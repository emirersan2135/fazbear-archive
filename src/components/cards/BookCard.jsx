// Card for one book, shaped like a physical book cover.
// Thin wrapper: maps a normalized book to EntityCard.
import EntityCard from './EntityCard.jsx'
import { formatYear } from '../../utils/normalize.js'
import { formatSeriesPosition } from '../../utils/bookFilters.js'

/**
 * @param {{
 *   book: ReturnType<typeof import('../../utils/normalize.js').normalizeBook>,
 *   seriesPosition?: { position: number, count: number }, // from buildSeriesPositions
 * }} props
 */
function BookCard({ book, seriesPosition }) {
  // "Fazbear's Frights · Book 3 of 12" (position in the series, not the raw API number)
  const place = formatSeriesPosition(seriesPosition)
  const subtitle = place ? `${book.series} · ${place}` : book.series

  return (
    <EntityCard
      variant="cover"
      to={`/books/${book.id}`}
      imagePath={book.img}
      imageAlt={`Cover of ${book.title}`}
      title={book.title}
      subtitle={subtitle}
      tags={[{ label: formatYear(book.year), variant: 'spotlight' }]}
      favoriteItem={{
        kind: 'book',
        id: book.id,
        name: book.title,
        subtitle: book.series,
        img: book.img,
      }}
    />
  )
}

export default BookCard
