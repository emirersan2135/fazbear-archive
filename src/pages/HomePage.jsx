// TEMPORARY: component showcase with real API data. Replaced by the real home
// page in prompt 9. Everything here exists only to see the shared components work.
import { useMemo, useState } from 'react'
import { getAllBooks, getAllCharacters, getAllLocations } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import { buildLocationCameraIds } from '../utils/locationCameras.js'
import { useFetch } from '../hooks/useFetch.js'
import { useLocalPagination } from '../hooks/useLocalPagination.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import PageHeader from '../components/common/PageHeader.jsx'
import FilterBar from '../components/common/FilterBar.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import SelectFilter from '../components/common/SelectFilter.jsx'
import ActiveFilters from '../components/common/ActiveFilters.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import LoadMoreButton from '../components/common/LoadMoreButton.jsx'
import LoadingGrid from '../components/common/LoadingGrid.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import CharacterCard from '../components/cards/CharacterCard.jsx'
import LocationCard from '../components/cards/LocationCard.jsx'
import BookCard from '../components/cards/BookCard.jsx'

const BUTTON_CLASS =
  'min-h-11 rounded border-2 border-spotlight px-4 font-display text-xl text-spotlight hover:bg-spotlight hover:text-stage-950 focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none'

function HomePage() {
  useDocumentTitle('')

  // TEMPORARY: local state only (the real pages will keep this in the URL).
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')

  const mainCast = useFetch((signal) => getAllCharacters({ signal }).then(pickMainCast), [])
  const locations = useFetch((signal) => getAllLocations({ signal }), [])
  const books = useFetch((signal) => getAllBooks({ signal }), [])
  const cameraIds = useMemo(() => buildLocationCameraIds(locations.data ?? []), [locations.data])

  // Type options with counts, derived from the Main Cast itself.
  const typeOptions = useMemo(() => {
    const counts = new Map()
    for (const character of mainCast.data ?? []) counts.set(character.type, (counts.get(character.type) ?? 0) + 1)
    return [...counts]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, count]) => ({ value: name, label: name, count }))
  }, [mainCast.data])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (mainCast.data ?? []).filter(
      (character) => (!type || character.type === type) && (!query || character.displayName.toLowerCase().includes(query)),
    )
  }, [mainCast.data, search, type])

  const pagination = useLocalPagination(filtered, 8, `${search}|${type}`)

  const clearFilters = () => {
    setSearch('')
    setType('')
  }

  return (
    <div className="space-y-12">
      <PageHeader title="Component showcase" description="TEMPORARY page: every shared component with real API data.">
        <button type="button" className={BUTTON_CLASS} onClick={() => console.log('Random clicked')}>
          Random
        </button>
      </PageHeader>

      <section>
        <SectionHeading title="Main Cast" />
        <FilterBar
          summary={mainCast.data ? `Showing ${pagination.shownCount} of ${filtered.length}` : null}
          search={<SearchBar value={search} onChange={setSearch} label="Search the Main Cast" placeholder="Search by name…" />}
        >
          <SelectFilter label="Type" value={type} onChange={setType} options={typeOptions} allLabel="All types" />
        </FilterBar>
        <ActiveFilters
          filters={[
            { key: 'q', label: 'Search', value: search.trim(), onRemove: () => setSearch('') },
            { key: 'type', label: 'Type', value: type, onRemove: () => setType('') },
          ]}
          onClearAll={clearFilters}
        />

        <div className="mt-5">
          <AsyncContent
            loading={mainCast.loading}
            error={mainCast.error}
            onRetry={mainCast.retry}
            isEmpty={filtered.length === 0}
            emptyFallback={
              <EmptyState message="No animatronic matches this search.">
                <button type="button" className={BUTTON_CLASS} onClick={clearFilters}>
                  Clear filters
                </button>
              </EmptyState>
            }
          >
            <CardGrid>
              {pagination.visibleItems.map((character) => (
                <CharacterCard key={character.id} character={character} />
              ))}
            </CardGrid>
            <LoadMoreButton {...pagination} onClick={pagination.showMore} />
          </AsyncContent>
        </div>
      </section>

      <section>
        <SectionHeading title="Locations" />
        <AsyncContent
          loading={locations.loading}
          error={locations.error}
          onRetry={locations.retry}
          isEmpty={locations.data?.length === 0}
          loadingFallback={<LoadingGrid count={3} aspect="video" />}
        >
          <CardGrid columns="feed">
            {(locations.data ?? []).slice(0, 3).map((location) => (
              <LocationCard key={location.id} location={location} cameraId={cameraIds.get(location.id)} />
            ))}
          </CardGrid>
        </AsyncContent>
      </section>

      <section>
        <SectionHeading title="Books" />
        <AsyncContent
          loading={books.loading}
          error={books.error}
          onRetry={books.retry}
          isEmpty={books.data?.length === 0}
          loadingFallback={<LoadingGrid count={4} aspect="cover" />}
        >
          <CardGrid>
            {(books.data ?? []).slice(0, 4).map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </CardGrid>
        </AsyncContent>
      </section>

      <section>
        <SectionHeading title="States demo" />
        <div className="grid gap-6 lg:grid-cols-2">
          <ErrorMessage message="Demo error: the archive did not answer." onRetry={() => console.log('Retry clicked')} />
          <EmptyState message="Demo empty state." />
        </div>
        <div className="mt-6">
          <LoadingGrid count={2} />
        </div>
      </section>
    </div>
  )
}

export default HomePage
