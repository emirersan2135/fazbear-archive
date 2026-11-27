// Pure helpers (no React) for the Books pages: filter options, search/filter,
// sorting, grouping by series and previous/next inside a series.
// The API has no working /books/series endpoint, so series come from the books.

const lower = (value) => String(value ?? '').trim().toLowerCase()
const yearOf = (book) => (typeof book.year === 'number' ? book.year : Infinity)

/**
 * Series in "release order": by the year of their first book, then by id.
 *
 * @param {object[]} books
 * @returns {Map<string, number>} series -> position (0 = oldest series)
 */
function buildSeriesOrder(books) {
  const firsts = new Map()
  for (const book of books) {
    const current = firsts.get(book.series)
    const key = [yearOf(book), book.id]
    if (!current || key[0] < current[0] || (key[0] === current[0] && key[1] < current[1])) firsts.set(book.series, key)
  }
  const ordered = [...firsts].sort(([, a], [, b]) => a[0] - b[0] || a[1] - b[1])
  return new Map(ordered.map(([series], index) => [series, index]))
}

/**
 * Series options for SelectFilter, in release order.
 *
 * @param {object[]} books
 */
export function buildSeriesOptions(books) {
  const order = buildSeriesOrder(books)
  const counts = new Map()
  for (const book of books) counts.set(book.series, (counts.get(book.series) ?? 0) + 1)
  return [...order.keys()].map((series) => ({ value: series, label: series, count: counts.get(series) }))
}

/**
 * Year options with counts, newest first. Value is the year as text ("2023").
 *
 * @param {object[]} books
 */
export function buildYearOptions(books) {
  const counts = new Map()
  for (const book of books) {
    if (typeof book.year === 'number') counts.set(book.year, (counts.get(book.year) ?? 0) + 1)
  }
  return [...counts]
    .sort(([a], [b]) => b - a)
    .map(([year, count]) => ({ value: String(year), label: String(year), count }))
}

/**
 * Search (title and series, any case) + series + year filters. Empty values are ignored.
 *
 * @param {object[]} books
 * @param {{ query?: string, series?: string, year?: string }} filters
 */
export function filterBooks(books, { query = '', series = '', year = '' } = {}) {
  const q = lower(query)
  return books.filter(
    (book) =>
      (!q || lower(book.title).includes(q) || lower(book.series).includes(q)) &&
      (!series || lower(book.series) === lower(series)) &&
      (!year || String(book.year) === String(year)),
  )
}

/** Sort options for the Sort dropdown. */
export const BOOK_SORT_OPTIONS = [
  { value: 'series', label: 'Series order' },
  { value: 'year-new', label: 'Newest first' },
  { value: 'year-old', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
]

/**
 * Returns a NEW sorted array.
 * - "series" (default): series in release order, then number in the series
 * - "year-new" / "year-old": by year, same year keeps series order
 * - "title": A–Z
 *
 * @param {object[]} books
 * @param {'series' | 'year-new' | 'year-old' | 'title'} sort
 */
export function sortBooks(books, sort = 'series') {
  const order = buildSeriesOrder(books)
  const bySeries = (a, b) =>
    (order.get(a.series) ?? 0) - (order.get(b.series) ?? 0) || (a.number ?? 0) - (b.number ?? 0) || a.id - b.id

  const list = [...books]
  if (sort === 'title') return list.sort((a, b) => a.title.localeCompare(b.title))
  if (sort === 'year-new') return list.sort((a, b) => yearOf(b) - yearOf(a) || bySeries(a, b))
  if (sort === 'year-old') return list.sort((a, b) => yearOf(a) - yearOf(b) || bySeries(a, b))
  return list.sort(bySeries)
}

/**
 * Groups books by series. Groups come in series release order; inside a group
 * the books keep the order they were given in (so the chosen sort still applies).
 *
 * @param {object[]} books
 * @returns {Array<{ series: string, books: object[] }>}
 */
export function groupBooksBySeries(books) {
  const order = buildSeriesOrder(books)
  const groups = new Map()
  for (const book of books) {
    if (!groups.has(book.series)) groups.set(book.series, { series: book.series, books: [] })
    groups.get(book.series).books.push(book)
  }
  return [...groups.values()].sort((a, b) => order.get(a.series) - order.get(b.series))
}

/**
 * The books of one series sorted by their number (then id).
 *
 * @param {object[]} books All books.
 * @param {string} series
 */
export function getSeriesBooks(books, series) {
  return books
    .filter((book) => book.series === series)
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0) || a.id - b.id)
}

/**
 * Each book's place inside its series, counted from 1 ("Book 2 of 3").
 * The API's own numbers can start at 0 (the interactive novels), so the
 * position is computed from the order of the series instead.
 *
 * @param {object[]} books All books.
 * @returns {Map<number, { position: number, count: number }>} book id -> place in series
 */
export function buildSeriesPositions(books) {
  const positions = new Map()
  for (const series of new Set(books.map((book) => book.series))) {
    const seriesBooks = getSeriesBooks(books, series)
    seriesBooks.forEach((book, index) => positions.set(book.id, { position: index + 1, count: seriesBooks.length }))
  }
  return positions
}

/** "Book 2 of 3", or "" when the place is unknown. */
export function formatSeriesPosition(place) {
  return place ? `Book ${place.position} of ${place.count}` : ''
}

/**
 * Previous and next book in the same series (wrapping around), for DetailNav.
 * Both null when the series has only this one book.
 *
 * @param {object[]} books All books.
 * @param {object} book
 * @returns {{ previous: object | null, next: object | null }}
 */
export function getSeriesNeighbors(books, book) {
  const series = getSeriesBooks(books, book.series)
  const index = series.findIndex((other) => other.id === book.id)
  if (index < 0 || series.length < 2) return { previous: null, next: null }
  return {
    previous: series[(index - 1 + series.length) % series.length],
    next: series[(index + 1) % series.length],
  }
}
