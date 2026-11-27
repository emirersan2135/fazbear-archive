// Checks and splits the name typed on the night shift contract.
// The name only ever stays in this browser (localStorage); it is never sent anywhere.

// Letters (any language), spaces, hyphens and apostrophes.
const ALLOWED = /^[\p{L}' -]+$/u

/**
 * Returns an error message for the user, or null when the name is fine.
 *
 * @param {string} value
 */
export function validateGuardName(value) {
  const name = String(value ?? '').trim()
  if (name.length < 2) return 'Please write at least 2 letters.'
  if (name.length > 40) return 'Please keep it under 40 characters.'
  if (!ALLOWED.test(name)) return 'Only letters, spaces, hyphens (-) and apostrophes (\') are allowed.'
  if (!/\p{L}.*\p{L}/u.test(name)) return 'Please write at least 2 letters.'
  return null
}

/** "  mike   schmidt " -> "mike schmidt" */
export function cleanGuardName(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ')
}

/** "Mike Schmidt" -> "Mike" */
export function getFirstName(fullName) {
  return cleanGuardName(fullName).split(' ')[0] ?? ''
}
