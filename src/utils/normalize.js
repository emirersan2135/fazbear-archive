// Pure helpers that turn raw API objects into predictable shapes.
// The API is a hobby project, so any field could be missing or have an
// unexpected type. Components only ever see normalized data and never crash.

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

// Years stay numbers so they can be sorted. Anything else, like the API's
// "Unconfirmed" or "1980s", becomes "Unknown".
function toYear(value) {
  return toNumberOrNull(value) ?? UNKNOWN
}

// Image paths are kept as strings. An empty string tells the image component
// to show its placeholder.
function toImagePath(value) {
  return typeof value === 'string' ? value.trim() : ''
}

// Display helper: 1993 -> "1993", "Unknown" -> "Unknown".
export function formatYear(year) {
  return typeof year === 'number' ? String(year) : UNKNOWN
}

// Security-camera style label used across the UI: 7 -> "CAM 07".
export function formatCamLabel(id) {
  return `CAM ${String(toId(id)).padStart(2, '0')}`
}

export function normalizeCharacter(raw = {}) {
  const data = raw ?? {}
  return {
    id: toId(data.id),
    name: toText(data.name),
    animal: toText(data.animal),
    type: toText(data.type),
    color: toArray(data.color),
    eyeColor: toArray(data.eyeColor),
    year: toYear(data.year),
    img: toImagePath(data.img),
  }
}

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

export function normalizeQuote(raw = {}) {
  const data = raw ?? {}
  return {
    id: toId(data.id),
    quote: toText(data.quote),
    said: toText(data.said),
  }
}
