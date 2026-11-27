// Styling config, not content: maps the API's color names to hex values only to
// draw small swatches next to the names (the names themselves come from the API).
// Covers every color/eyeColor name used by the Main Cast (checked 27.11.2026).

const COLOR_HEX = {
  beige: '#d9c3a0',
  black: '#111111',
  blue: '#3b82f6',
  brown: '#8b5a2b',
  gold: '#d4a017',
  golden: '#d4a017',
  green: '#22c55e',
  grey: '#9ca3af',
  gray: '#9ca3af',
  magenta: '#d946ef',
  orange: '#f97316',
  pink: '#f472b6',
  purple: '#8b5cf6',
  red: '#ef4444',
  silver: '#cbd5e1',
  white: '#f5f5f4',
  yellow: '#facc15',
}

const FALLBACK_HEX = '#6b7280' // neutral grey for names not in the map

/**
 * "Brown" -> "#8b5a2b". Unknown names get a neutral grey.
 *
 * @param {string} name
 */
export function getColorHex(name) {
  return COLOR_HEX[String(name ?? '').trim().toLowerCase()] ?? FALLBACK_HEX
}
