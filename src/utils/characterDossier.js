// Fallback biography: 2-3 sentences written from the FNaF API fields, used when
// the wiki has no text for a character (or cannot be reached). Parts with
// unknown values are simply left out, so no sentence says "Unknown".
import { UNKNOWN } from './normalize.js'

const isKnown = (value) => value !== undefined && value !== null && value !== '' && value !== UNKNOWN

// "a" or "an" before a word ("an alligator", "a bear").
const article = (word) => (/^[aeiou]/i.test(word) ? 'an' : 'a')

// ["Brown", "Black", "White"] -> "brown, black and white"
function joinList(items) {
  const words = items.map((item) => item.toLowerCase())
  if (words.length <= 1) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`
}

/**
 * @param {object} character Normalized character (displayName, animal, type, year, color, eyeColor).
 * @param {string | null} game From getGameForCharacter.
 * @returns {string}
 */
export function buildDossier(character, game) {
  const name = character.displayName ?? character.name
  const animal = isKnown(character.animal) ? character.animal.toLowerCase() : null
  // "Other" is the API's catch-all type: "of the Other line" would read oddly.
  const type = isKnown(character.type) && character.type !== 'Other' ? character.type : null

  // Sentence 1: what it is and where it first appeared.
  let first = animal ? `${name} is ${article(animal)} ${animal} animatronic` : `${name} is an animatronic`
  if (type) first += ` of the ${type} line`
  if (game) first += `, first seen in ${game}`
  const sentences = [`${first}.`]

  // Sentence 2: only a real number counts as a date ("Unconfirmed" is skipped).
  if (typeof character.year === 'number') sentences.push(`Records date it to ${character.year}.`)

  // Sentence 3: colors and eyes, whichever are known.
  const colors = character.color ?? []
  const eyes = character.eyeColor ?? []
  if (colors.length > 0 && eyes.length > 0) {
    sentences.push(`Its colors are ${joinList(colors)}, with ${joinList(eyes)} eyes.`)
  } else if (colors.length > 0) {
    sentences.push(`Its colors are ${joinList(colors)}.`)
  } else if (eyes.length > 0) {
    sentences.push(`It has ${joinList(eyes)} eyes.`)
  }

  return sentences.join(' ')
}
