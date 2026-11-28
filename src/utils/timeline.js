// Groups characters by year for the Timeline page. Pure function, no React.
import { formatYear, getYearNumber } from './normalize.js'

export const UNDATED_KEY = 'undated'

/**
 * Year groups sorted from the oldest year to the newest. Characters without an
 * exact year ("Unconfirmed", "1980s", "Unknown") go into one last group,
 * "Undated records". Inside a group the input order is kept (Main Cast order).
 *
 * @param {Array<{ year: number | string }>} characters
 * @returns {Array<{ key: string, year: number | null, label: string, characters: object[] }>}
 */
export function groupByYear(characters) {
  const byYear = new Map()
  const undated = []

  for (const character of characters) {
    const year = getYearNumber(character.year)
    if (year === null) {
      undated.push(character)
    } else {
      if (!byYear.has(year)) byYear.set(year, [])
      byYear.get(year).push(character)
    }
  }

  const groups = [...byYear.keys()]
    .sort((a, b) => a - b)
    .map((year) => ({ key: String(year), year, label: formatYear(year), characters: byYear.get(year) }))

  if (undated.length > 0) {
    groups.push({ key: UNDATED_KEY, year: null, label: 'Undated records', characters: undated })
  }
  return groups
}
