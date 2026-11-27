// Tolerant comparison of game names coming from different places (the Main
// Cast config and the locations API). Only exact matches after cleaning count,
// so "FNaF" never matches "FNaF 2" and a location never gets wrong characters.

/**
 * "Five Nights at Freddy's: Sister Location" -> "fnaf sister location"
 * "FNaF 2" -> "fnaf 2"
 *
 * @param {string} name
 */
export function normalizeGameName(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/five nights at freddy'?s/g, 'fnaf')
    .replace(/[^a-z0-9 ]+/g, ' ') // punctuation (: ' - !) becomes a space
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * True when two game names mean the same game.
 *
 * @param {string} a
 * @param {string} b
 */
export function isSameGame(a, b) {
  const left = normalizeGameName(a)
  return left !== '' && left === normalizeGameName(b)
}
