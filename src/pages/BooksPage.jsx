// /books: all books with search, series/year filters, sort, two views
// ("Shelf" grouped by series, or a flat "Grid") and "Load more".
// Search, filters, sort and view live in the URL.
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllBooks } from '../services/api.js'
import {
  BOOK_SORT_OPTIONS,
  buildSeriesOptions,
  buildSeriesPositions,
  buildYearOptions,
  filterBooks,
  groupBooksBySeries,
  sortBooks,
} from '../utils/bookFilters.js'
import { findOptionValue } from '../utils/characterFilters.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDebouncedUrlSearch, useUrlParam } from '../hooks/useUrlState.js'
import { useLocalPagination } from '../hooks/useLocalPagination.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import PageHeader from '../components/common/PageHeader.jsx'
import { BUTTON_SPOTLIGHT } from '../components/common/buttonStyles.js'
import FilterBar from '../components/common/FilterBar.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import SelectFilter from '../components/common/SelectFilter.jsx'
import SortSelect from '../components/common/SortSelect.jsx'
import SegmentedControl from '../components/common/SegmentedControl.jsx'
import ActiveFilters from '../components/common/ActiveFilters.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import LoadingGrid from '../components/common/LoadingGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadMoreButton from '../components/common/LoadMoreButton.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import BookCard from '../components/cards/BookCard.jsx'
import BookShelf from '../components/cards/BookShelf.jsx'
import { pickRandom } from '../utils/random.js'

const PAGE_SIZE = 12

const VIEW_OPTIONS = [
  { value: 'shelf', label: 'Shelf' },
  { value: 'grid', label: 'Grid' },
]


function BooksPage() {
  useDocumentTitle('Books')
  const navigate = useNavigate()

  const { data, loading, error, retry } = useFetch((signal) => getAllBooks({ signal }), [])
  const books = useMemo(() => data ?? [], [data])

  const seriesOptions = useMemo(() => buildSeriesOptions(books), [books])
  const yearOptions = useMemo(() => buildYearOptions(books), [books])

  // URL state: ?q=&series=&year=&sort=&view=
  const [searchInput, setSearchInput, query] = useDebouncedUrlSearch('q')
  const [seriesParam, setSeries] = useUrlParam('series')
  const [yearParam, setYear] = useUrlParam('year')
  const [sortParam, setSort] = useUrlParam('sort', 'series')
  const [viewParam, setView] = useUrlParam('view', 'shelf')
  const series = findOptionValue(seriesOptions, seriesParam)
  const year = findOptionValue(yearOptions, yearParam)
  const sort = findOptionValue(BOOK_SORT_OPTIONS, sortParam) || 'series'
  const view = viewParam === 'grid' ? 'grid' : 'shelf'

  // Filter, then sort, then paginate.
  const results = useMemo(
    () => sortBooks(filterBooks(books, { query, series, year }), sort),
    [books, query, series, year, sort],
  )
  const pagination = useLocalPagination(results, PAGE_SIZE, [query, series, year, sort, view].join('|'))

  // Shelf: paginate the flat list first, THEN group what is visible, so
  // "Load more" just adds books to the shelves.
  const visibleShelves = useMemo(() => groupBooksBySeries(pagination.visibleItems), [pagination.visibleItems])
  const seriesCounts = useMemo(() => new Map(seriesOptions.map((option) => [option.value, option.count])), [seriesOptions])
  // From ALL books, so "Book 2 of 3" stays correct while filters are active.
  const seriesPositions = useMemo(() => buildSeriesPositions(books), [books])

  function clearFilters() {
    setSearchInput('')
    setSeries('')
    setYear('')
  }

  function openRandom() {
    if (books.length === 0) return
    navigate(`/books/${pickRandom(books).id}`)
  }

  return (
    <>
      <PageHeader
        title="Books"
        description="Novels, short-story anthologies, graphic novels and guide books that expand the story beyond the games."
      >
        <button type="button" onClick={openRandom} disabled={books.length === 0} className={BUTTON_SPOTLIGHT}>
          Random book
        </button>
      </PageHeader>

      <FilterBar
        summary={data ? `Showing ${pagination.shownCount} of ${results.length} books` : null}
        search={
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            label="Search books"
            placeholder="Search by title or series…"
          />
        }
      >
        <SelectFilter label="Series" value={series} onChange={setSeries} options={seriesOptions} allLabel="All series" />
        <SelectFilter label="Year" value={year} onChange={setYear} options={yearOptions} allLabel="All years" />
        <SortSelect value={sort} onChange={setSort} options={BOOK_SORT_OPTIONS} />
        <SegmentedControl label="View" value={view} onChange={setView} options={VIEW_OPTIONS} />
      </FilterBar>

      <ActiveFilters
        filters={[
          { key: 'q', label: 'Search', value: query, onRemove: () => setSearchInput('') },
          { key: 'series', label: 'Series', value: series, onRemove: () => setSeries('') },
          { key: 'year', label: 'Year', value: year, onRemove: () => setYear('') },
        ]}
        onClearAll={clearFilters}
      />

      <div className="mt-6">
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={retry}
          isEmpty={results.length === 0}
          loadingFallback={<LoadingGrid count={PAGE_SIZE} aspect="cover" />}
          emptyFallback={
            <EmptyState title="No signal" message="No book matches these filters.">
              <button type="button" onClick={clearFilters} className={BUTTON_SPOTLIGHT}>
                Clear filters
              </button>
            </EmptyState>
          }
        >
          {view === 'shelf' ? (
            <div className="space-y-10">
              {visibleShelves.map((shelf) => (
                <section key={shelf.series} aria-label={shelf.series}>
                  <SectionHeading title={shelf.series}>
                    <span className="shrink-0 font-display text-lg leading-none text-stone-400">
                      {seriesCounts.get(shelf.series)} {seriesCounts.get(shelf.series) === 1 ? 'book' : 'books'}
                    </span>
                  </SectionHeading>
                  <BookShelf books={shelf.books} seriesPositions={seriesPositions} />
                </section>
              ))}
            </div>
          ) : (
            <CardGrid>
              {pagination.visibleItems.map((book) => (
                <BookCard key={book.id} book={book} seriesPosition={seriesPositions.get(book.id)} />
              ))}
            </CardGrid>
          )}
          <LoadMoreButton
            onClick={pagination.showMore}
            shownCount={pagination.shownCount}
            totalCount={pagination.totalCount}
            hasMore={pagination.hasMore}
          />
        </AsyncContent>
      </div>
    </>
  )
}

export default BooksPage
