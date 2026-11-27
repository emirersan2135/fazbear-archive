// Card for one book, shaped like a physical book cover.
// Thin wrapper: maps a normalized book to EntityCard.
import EntityCard from './EntityCard.jsx'
import { formatYear } from '../../utils/normalize.js'

/**
 * @param {{ book: ReturnType<typeof import('../../utils/normalize.js').normalizeBook> }} props
 */
function BookCard({ book }) {
  // "Fazbear's Frights · #3" (the number is left out when unknown)
  const subtitle = book.number !== null ? `${book.series} · #${book.number}` : book.series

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
