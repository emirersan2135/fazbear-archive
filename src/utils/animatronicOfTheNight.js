// "Animatronic of the night" on the home page: one random Main Cast character,
// chosen once per browser session and remembered in sessionStorage, so it
// stays the same while you move around the site (a new tab = a new night).

const STORAGE_KEY = 'fazbear-animatronic-of-the-night:v1'

function readStoredId() {
  try {
    return Number(sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return Number.NaN
  }
}

function storeId(id) {
  try {
    sessionStorage.setItem(STORAGE_KEY, String(id))
  } catch {
    // Storage unavailable: a new pick on every visit, which is fine.
  }
}

/**
 * Returns the character of this session. Calling it again returns the same
 * one (the id is stored the first time), so it is safe to call during render.
 *
 * @param {object[]} mainCast
 * @returns {object | null}
 */
export function getAnimatronicOfTheNight(mainCast) {
  if (!mainCast || mainCast.length === 0) return null
  const stored = mainCast.find((character) => character.id === readStoredId())
  if (stored) return stored

  const picked = mainCast[Math.floor(Math.random() * mainCast.length)]
  storeId(picked.id)
  return picked
}
