// Pure helpers (no React) for the Animatronics list: search, filter, sort and
// the options of the filter dropdowns. Kept here so the page stays short and
// the logic is easy to test and explain.
import { getGameForCharacter, MAIN_CAST_GAMES } from './mainCast.js'
import { getYearNumber } from './normalize.js'

const lower = (value) => String(value ?? '').trim().toLowerCase()

/**
 * Case-insensitive search on the display name, the API name, type and animal
 * ("shadow bonnie" and "rwq" both find RWQFSFASXC).
 *
 * @param {object} character Normalized character.
 * @param {string} query
 */
export function matchesSearch(character, query) {
  const q = lower(query)
  if (!q) return true
  return [character.displayName, character.name, character.type, character.animal].some((field) =>
    lower(field).includes(q),
  )
}

/**
 * Set of everyone who "said" a quote, lowercased, for fast lookups.
 *
 * @param {Array<{ said: string }>} quotes
 */
export function buildSpeakerSet(quotes) {
  return new Set((quotes ?? []).map((quote) => lower(quote.said)))
}

/**
 * True when the character has at least one quote (API name or display name).
 *
 * @param {object} character
 * @param {Set<string> | null} speakers From buildSpeakerSet; null = quotes unavailable.
 */
export function hasRecordedMessages(character, speakers) {
  if (!speakers) return false
  return speakers.has(lower(character.name)) || speakers.has(lower(character.displayName))
}

/**
 * Keeps the characters that match every active filter. Empty values are ignored.
 * Comparisons ignore case, so links like ?type=toy work too.
 * messagesOnly needs `speakers`; without it (quotes failed) the filter is ignored.
 *
 * @param {object[]} characters
 * @param {{ query?: string, type?: string, animal?: string, game?: string,
 *           messagesOnly?: boolean, speakers?: Set<string> | null }} filters
 */
export function filterCharacters(
  characters,
  { query = '', type = '', animal = '', game = '', messagesOnly = false, speakers = null } = {},
) {
  return characters.filter(
    (character) =>
      matchesSearch(character, query) &&
      (!type || lower(character.type) === lower(type)) &&
      (!animal || lower(character.animal) === lower(animal)) &&
      (!game || lower(getGameForCharacter(character.name)) === lower(game)) &&
      (!messagesOnly || !speakers || hasRecordedMessages(character, speakers)),
  )
}

/** Sort options for the Sort select, in display order. */
export const SORT_OPTIONS = [
  { value: 'game', label: 'Game order' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'year', label: 'Year' },
]

/**
 * Returns a NEW sorted array (the input is never changed).
 * - "game" (default): keep the Main Cast order, which is grouped by game
 * - "name": A–Z
 * - "year": oldest first; characters without an exact year go last
 *
 * @param {object[]} characters
 * @param {'game' | 'name' | 'year'} sort
 */
export function sortCharacters(characters, sort = 'game') {
  const list = [...characters]
  if (sort === 'name') return list.sort((a, b) => a.displayName.localeCompare(b.displayName))
  if (sort === 'year') {
    return list.sort((a, b) => {
      const yearA = getYearNumber(a.year) ?? Infinity
      const yearB = getYearNumber(b.year) ?? Infinity
      // Same year (or both unknown): keep the game order (sort is stable).
      return yearA === yearB ? 0 : yearA - yearB
    })
  }
  return list // "game": the Main Cast list is already in game order
}

/**
 * Unique values of one field with counts, sorted A–Z, in SelectFilter's shape.
 * Example: buildFilterOptions(cast, 'type') -> [{ value: 'Toy', label: 'Toy', count: 4 }, ...]
 *
 * @param {object[]} characters
 * @param {'type' | 'animal'} key
 */
export function buildFilterOptions(characters, key) {
  const counts = new Map()
  for (const character of characters) {
    const value = character[key]
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([value, count]) => ({ value, label: value, count }))
}

/**
 * Game options in release order (not A–Z), only games that have characters.
 *
 * @param {object[]} characters
 */
export function buildGameOptions(characters) {
  const counts = new Map()
  for (const character of characters) {
    const game = getGameForCharacter(character.name)
    if (game) counts.set(game, (counts.get(game) ?? 0) + 1)
  }
  return MAIN_CAST_GAMES.filter((game) => counts.has(game)).map((game) => ({
    value: game,
    label: game,
    count: counts.get(game),
  }))
}

/**
 * Finds the option that matches a URL value, ignoring case ("toy" -> "Toy").
 * Returns "" when there is no match, so the select shows "All".
 *
 * @param {Array<{ value: string }>} options
 * @param {string} value
 */
export function findOptionValue(options, value) {
  if (!value) return ''
  return options.find((option) => lower(option.value) === lower(value))?.value ?? ''
}
