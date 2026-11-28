// /books/:id: one book with its cover, facts, a wiki summary (or a fallback),
// the other books of the series and books from the same year.
//
// A note from me: the FNaF books expand the story beyond the games. The novel
// trilogy (The Silver Eyes, The Twisted Ones, The Fourth Closet) tells its own
// version of the story in a separate continuity. Fazbear Frights and Tales from
// the Pizzaplex are anthology series of short horror stories, and The Freddy
// Files and the Ultimate Guide are official guide books. I gave the books their
// own section so they are part of the archive, not just a footnote to the games.
import { useParams } from 'react-router-dom'
import { NotFoundError, getAllBooks, getBook, getBookSummary } from '../services/api.js'
import {
  buildSeriesPositions,
  formatSeriesPosition,
  getSeriesBooks,
  getSeriesNeighbors,
} from '../utils/bookFilters.js'
import { buildBookDossier } from '../utils/bookDossier.js'
import { getCameraForPath } from '../utils/cameras.js'
import { formatYear } from '../utils/normalize.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import DetailNav from '../components/common/DetailNav.jsx'
import DetailSkeleton from '../components/common/DetailSkeleton.jsx'
import SignalLost from '../components/common/SignalLost.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import InlineError from '../components/common/InlineError.jsx'
import FavoriteButton from '../components/common/FavoriteButton.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import Tag from '../components/common/Tag.jsx'
import BiographyPanel from '../components/common/BiographyPanel.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import BookCard from '../components/cards/BookCard.jsx'
import BookCover from '../components/books/BookCover.jsx'

const SAME_YEAR_LIMIT = 8
// "CAM 04 · Books" comes from cameras.js, not hard-coded.
const SECTION_CAMERA = getCameraForPath('/books')

/** "/books?series=Trilogy" (opens the list with that filter). */
const listLink = (param, value) => `/books?${new URLSearchParams({ [param]: String(value) })}`

function BookDetailPage() {
  const { id } = useParams()
  const bookRequest = useFetch((signal) => getBook(id, { signal }), [id])
  const allRequest = useFetch((signal) => getAllBooks({ signal }), []) // cached
  const book = bookRequest.data

  // Wiki summary; the page never waits for it and errors fall back quietly.
  const summaryRequest = useFetch(
    (signal) => (book ? getBookSummary(book, { signal }) : Promise.resolve(null)),
    [book?.id],
  )

  const notFound = bookRequest.error instanceof NotFoundError
  useDocumentTitle(book?.title ?? (notFound ? 'Signal lost' : 'Book'))

  if (bookRequest.loading) return <DetailSkeleton aspect="cover" />
  if (notFound) return <SignalLost backTo="/books" backLabel="Back to books" />
  if (bookRequest.error) return <ErrorMessage message={bookRequest.error.message} onRetry={bookRequest.retry} />

  const allBooks = allRequest.data ?? []
  const seriesBooks = getSeriesBooks(allBooks, book.series)
  const seriesPositions = buildSeriesPositions(allBooks)
  const { previous, next } = getSeriesNeighbors(allBooks, book)
  const moreFromSeries = seriesBooks.filter((other) => other.id !== book.id)
  const sameYear =
    typeof book.year === 'number'
      ? allBooks.filter((other) => other.year === book.year && other.id !== book.id).slice(0, SAME_YEAR_LIMIT)
      : []

  // "Book 2 of 3", from the book's position in its series (API numbers can start at 0).
  const numberLabel = formatSeriesPosition(seriesPositions.get(book.id)) || 'Unknown'

  const toNav = (other) => (other ? { to: `/books/${other.id}`, label: other.title } : null)

  return (
    <article>
      <DetailNav
        sectionLabel={`CAM ${SECTION_CAMERA.id} · ${SECTION_CAMERA.label}`}
        sectionTo={SECTION_CAMERA.path}
        currentLabel={book.title}
        previous={toNav(previous)}
        next={toNav(next)}
      />

      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <BookCover book={book} />

        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-5xl leading-none text-spotlight sm:text-6xl">{book.title}</h1>
            <FavoriteButton
              size="md"
              item={{ kind: 'book', id: book.id, name: book.title, subtitle: book.series, img: book.img }}
            />
          </div>

          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-stage-700 pt-6">
            <dt className="font-display text-xl leading-6 text-stone-400">Series</dt>
            <dd className="leading-6">
              <Tag variant="monitor" to={listLink('series', book.series)}>
                {book.series}
              </Tag>
            </dd>
            <dt className="font-display text-xl leading-6 text-stone-400">Number</dt>
            <dd className="leading-6 text-stone-100">{numberLabel}</dd>
            <dt className="font-display text-xl leading-6 text-stone-400">Year</dt>
            <dd className="leading-6">
              {typeof book.year === 'number' ? (
                <Tag variant="spotlight" to={listLink('year', book.year)}>
                  {book.year}
                </Tag>
              ) : (
                <span className="text-stone-100">{formatYear(book.year)}</span>
              )}
            </dd>
          </dl>

          <BiographyPanel
            heading="ARCHIVE COPY"
            loading={summaryRequest.loading}
            bio={summaryRequest.error ? null : summaryRequest.data}
            requestedTitle={book.title}
            fallbackText={buildBookDossier(book, seriesBooks.length)}
          />
        </div>
      </div>

      {allRequest.error && (
        <InlineError className="mt-12" message="Other books of this series could not be loaded." onRetry={allRequest.retry} />
      )}

      {moreFromSeries.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="More from this series" />
          <CardGrid>
            {moreFromSeries.map((other) => (
              <BookCard key={other.id} book={other} seriesPosition={seriesPositions.get(other.id)} />
            ))}
          </CardGrid>
        </section>
      )}

      {sameYear.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="Published the same year" />
          <CardGrid>
            {sameYear.map((other) => (
              <BookCard key={other.id} book={other} seriesPosition={seriesPositions.get(other.id)} />
            ))}
          </CardGrid>
        </section>
      )}
    </article>
  )
}

export default BookDetailPage
