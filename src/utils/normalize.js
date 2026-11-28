// Pure helpers that turn raw API objects into predictable shapes.
// The API is a hobby project, so any field could be missing or have an
// unexpected type. Components only ever see normalized data and never crash.
import { getDisplayName } from './mainCast.js'

export const UNKNOWN = 'Unknown'

// Always returns an array of non-empty strings.
// "Brown" -> ["Brown"], null -> [], ["Brown", ""] -> ["Brown"]
export function toArray(value) {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== null && item !== undefined && String(item).trim() !== '')
      .map((item) => String(item).trim())
  }
  if (typeof value === 'string' && value.trim() !== '') return [value.trim()]
  return []
}

// Text fields fall back to "Unknown" when empty or not text.
function toText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value === 'string' && value.trim() !== '') return value.trim()
  return UNKNOWN
}

// IDs are always numbers (the router gives us strings, the API gives numbers).
function toId(value) {
  const id = Number(value)
  return Number.isFinite(id) ? id : 0
}

// Optional numeric field (e.g. book number): a number or null.
function toNumberOrNull(value) {
  const num = typeof value === 'string' ? Number(value.trim()) : value
  return typeof num === 'number' && Number.isFinite(num) ? num : null
}

// "1993" -> 1993, " 2015 " -> 2015, "1980s" -> null, "" -> null.
// Only strings that are a whole number (nothing else) count as numbers.
function parseYearNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) return Number(value.trim())
  return null
}

// Year rule:
//   - a number (or a clean numeric string) stays a number, so it can be sorted
//   - any other non-empty text ("Unconfirmed", "1980s") is kept exactly as the API sends it
//   - empty, null or undefined becomes "Unknown"
function toYear(value) {
  const number = parseYearNumber(value)
  if (number !== null) return number
  if (typeof value === 'string' && value.trim() !== '') return value.trim()
  return UNKNOWN
}

// Image paths are kept as strings. An empty string tells the image component
// to show its placeholder.
function toImagePath(value) {
  return typeof value === 'string' ? value.trim() : ''
}

// Display helper: 1993 -> "1993", "Unconfirmed" -> "Unconfirmed", null -> "Unknown".
export function formatYear(year) {
  if (typeof year === 'number' && Number.isFinite(year)) return String(year)
  if (typeof year === 'string' && year.trim() !== '') return year.trim()
  return UNKNOWN
}

// For sorting and grouping (e.g. the Timeline page): the year as a number,
// or null when there is no exact year ("Unconfirmed", "1980s", "Unknown").
export function getYearNumber(year) {
  return parseYearNumber(year)
}

// Security-camera style label used across the UI: 7 -> "CAM 07".
export function formatCamLabel(id) {
  return `CAM ${String(toId(id)).padStart(2, '0')}`
}

/** A raw API character -> a safe object (missing fields become "Unknown" / []). */
export function normalizeCharacter(raw = {}) {
  const data = raw ?? {}
  const name = toText(data.name)
  return {
    id: toId(data.id),
    name, // the real API name (used for matching)
    displayName: getDisplayName(name), // what we show (see DISPLAY_NAMES in mainCast.js)
    animal: toText(data.animal),
    type: toText(data.type),
    color: toArray(data.color),
    eyeColor: toArray(data.eyeColor),
    year: toYear(data.year),
    img: toImagePath(data.img),
  }
}

/** A raw API location -> a safe object. */
export function normalizeLocation(raw = {}) {
  const data = raw ?? {}
  return {
    id: toId(data.id),
    name: toText(data.name),
    game: toText(data.game),
    gameNumber: toNumberOrNull(data.gameNumber),
    img: toImagePath(data.img),
  }
}

/** A raw API book -> a safe object. */
export function normalizeBook(raw = {}) {
  const data = raw ?? {}
  return {
    id: toId(data.id),
    title: toText(data.title),
    series: toText(data.series),
    year: toYear(data.year),
    number: toNumberOrNull(data.number),
    img: toImagePath(data.img),
  }
}

/** A raw API quote -> a safe object. */
export function normalizeQuote(raw = {}) {
  const data = raw ?? {}
  return {
    id: toId(data.id),
    quote: toText(data.quote),
    said: toText(data.said),
  }
}
