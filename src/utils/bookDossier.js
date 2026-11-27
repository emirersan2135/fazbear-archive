// Fallback summary for a book, written from the FNaF API fields only. Used when
// the wiki has no article for the book (or cannot be reached).

/**
 * "The Twisted Ones is book 2 of 3 in the Trilogy series, published in 2017."
 *
 * @param {{ title: string, series: string, number: number | null, year: number | string }} book
 * @param {number} seriesCount How many books the API lists in this series.
 */
export function buildBookDossier(book, seriesCount) {
  const hasNumber = typeof book.number === 'number' && book.number > 0
  const hasSeries = book.series && book.series !== 'Unknown'

  let sentence = book.title
  if (hasNumber && hasSeries && seriesCount > 1) sentence += ` is book ${book.number} of ${seriesCount} in the ${book.series} series`
  else if (hasSeries) sentence += ` is part of the ${book.series} series`
  else sentence += ' is a book from the Five Nights at Freddy’s series'

  if (typeof book.year === 'number') sentence += `, published in ${book.year}`
  return `${sentence}.`
}
