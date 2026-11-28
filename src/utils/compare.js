// Builds the Compare page table and the "Shared traits" sentence from two
// characters' API data (no hand-written text per character). No React.
import { getGameForCharacter } from './mainCast.js'
import { getDefenseForCharacter } from './defenses.js'
import { formatYear, UNKNOWN } from './normalize.js'

const lower = (value) => String(value ?? '').toLowerCase()
const sameList = (a = [], b = []) => a.length === b.length && a.every((item) => b.map(lower).includes(lower(item)))

/** How many API quotes a character has (said by its API name or its display name). */
export function countQuotes(character, quotes) {
  const names = [lower(character.name), lower(character.displayName)]
  return quotes.filter((quote) => names.includes(lower(quote.said))).length
}

/**
 * The comparison rows. `kind` tells the page how to draw a value ("colors" =
 * swatches). `match` is true when both values are the same (and known).
 *
 * @param {object} a
 * @param {object} b
 * @param {Array<{ said: string }> | null} quotes null while loading or when the quotes failed
 */
export function buildComparison(a, b, quotes) {
  const row = (key, label, valueA, valueB, kind = 'text') => {
    const known = valueA !== UNKNOWN && valueB !== UNKNOWN && valueA !== null && valueB !== null
    const match = known && (kind === 'colors' ? sameList(valueA, valueB) : lower(valueA) === lower(valueB))
    return { key, label, a: valueA, b: valueB, kind, match }
  }
  const messages = (character) => (quotes ? countQuotes(character, quotes) : null)
  return [
    row('game', 'Game', getGameForCharacter(a.name) ?? UNKNOWN, getGameForCharacter(b.name) ?? UNKNOWN),
    row('type', 'Type', a.type, b.type),
    row('animal', 'Animal', a.animal, b.animal),
    row('year', 'Year', formatYear(a.year), formatYear(b.year)),
    row('colors', 'Colors', a.color ?? [], b.color ?? [], 'colors'),
    row('eyes', 'Eye color', a.eyeColor ?? [], b.eyeColor ?? [], 'colors'),
    row('defense', 'Defense', getDefenseForCharacter(a).label, getDefenseForCharacter(b).label),
    row('messages', 'Recorded messages', messages(a), messages(b)),
  ]
}

// ["a", "b", "c"] -> "a, b and c"
function joinList(items) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
}

/** "Freddy Fazbear and Toy Freddy have the same animal (bear) and the color brown in common." */
export function sharedTraits(a, b, rows) {
  const byKey = Object.fromEntries(rows.map((item) => [item.key, item]))
  const traits = []
  if (byKey.game.match) traits.push(`the same game (${byKey.game.a})`)
  if (byKey.type.match && a.type !== 'Other') traits.push(`the same type (${a.type})`)
  if (byKey.animal.match) traits.push(`the same animal (${lower(a.animal)})`)
  if (byKey.year.match) traits.push(`the same year (${byKey.year.a})`)
  const sharedColors = (a.color ?? []).filter((color) => (b.color ?? []).map(lower).includes(lower(color))).map(lower)
  if (sharedColors.length > 0) traits.push(`the ${sharedColors.length === 1 ? 'color' : 'colors'} ${joinList(sharedColors)} in common`)
  if (byKey.eyes.match && (a.eyeColor ?? []).length > 0) traits.push(`the same eye color (${joinList((a.eyeColor ?? []).map(lower))})`)
  if (byKey.defense.match) traits.push(`the same defense (${lower(byKey.defense.a)})`)

  if (traits.length === 0) return `${a.displayName} and ${b.displayName} have nothing in common in the archive records.`
  return `${a.displayName} and ${b.displayName} have ${joinList(traits)}.`
}

/** Example pairs for the empty state (API names); pairs with a missing name are skipped. */
export const EXAMPLE_PAIRS = [
  ['Freddy Fazbear', 'Toy Freddy'],
  ['Foxy', 'Mangle'],
  ['Springtrap', 'Glitchtrap'],
  ['Bonnie', 'Withered Bonnie'],
]
