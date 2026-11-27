// Books standing on a dark wooden shelf, like the shelves of the Prize Corner.
// Used by the "Shelf" view of the Books page.
import BookCard from './BookCard.jsx'

/**
 * Every cell draws its own piece of shelf under the book. The cells have no
 * horizontal gap, so the pieces join into one plank under each row.
 *
 * @param {{
 *   books: object[],
 *   seriesPositions?: Map<number, { position: number, count: number }>,
 * }} props
 */
function BookShelf({ books, seriesPositions }) {
  return (
    <ul className="grid grid-cols-2 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      {books.map((book) => (
        <li key={book.id} className="relative flex px-1.5 pb-4 sm:px-3">
          <BookCard book={book} seriesPosition={seriesPositions?.get(book.id)} />
          {/* Shelf plank + its shadow */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-3 bg-[linear-gradient(to_bottom,#6b4428,#3b2416_60%,#1f130b)] shadow-[0_10px_14px_-6px_rgb(0_0_0/0.85)]"
          />
        </li>
      ))}
    </ul>
  )
}

export default BookShelf
