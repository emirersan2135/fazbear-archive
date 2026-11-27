// Pure helpers (no React) for the locations: game-style camera ids ("2A"),
// grouping by game, filter options, filtering, and a generated camera map.
//
// Games are grouped by gameNumber, not by name: the API spells game 10 two
// ways ("Five Nights at Freddy's AR: Special Delivery" and "... Special
// Delivery"), but it is one game. Locations without a number are grouped by name.
import { normalizeGameName } from './gameNames.js'

const lower = (value) => String(value ?? '').trim().toLowerCase()
const hasGameNumber = (location) => typeof location.gameNumber === 'number' && Number.isFinite(location.gameNumber)

/**
 * Key that identifies a location's game: "2" for gameNumber 2, "x:<name>" without a number.
 *
 * @param {{ gameNumber: number | null, game: string }} location
 */
export function getGameKey(location) {
  return hasGameNumber(location) ? String(location.gameNumber) : `x:${normalizeGameName(location.game)}`
}

// Stable order: by game number (missing numbers last), then by id.
function compareLocations(a, b) {
  const numberA = hasGameNumber(a) ? a.gameNumber : Infinity
  const numberB = hasGameNumber(b) ? b.gameNumber : Infinity
  return numberA - numberB || a.id - b.id
}

/** 0 -> "A", 25 -> "Z", 26 -> "AA" (more than 26 rooms in one game would be rare). */
function toLetters(index) {
  let letters = ''
  let n = index
  do {
    letters = String.fromCharCode(65 + (n % 26)) + letters
    n = Math.floor(n / 26) - 1
  } while (n >= 0)
  return letters
}

/**
 * Gives every location a camera id like in the games: game number + letter in
 * id order ("2A", "2B"...). Locations without a game number get "XA", "XB"...
 *
 * @param {object[]} locations Normalized locations.
 * @returns {Map<number, string>} location id -> camera id
 */
export function buildLocationCameraIds(locations) {
  const counters = new Map()
  const ids = new Map()
  for (const location of [...locations].sort(compareLocations)) {
    const prefix = hasGameNumber(location) ? String(location.gameNumber) : 'X'
    const index = counters.get(prefix) ?? 0
    counters.set(prefix, index + 1)
    ids.set(location.id, `${prefix}${toLetters(index)}`)
  }
  return ids
}

/**
 * Groups locations by game, sorted by game number (missing numbers last).
 * The group's name is the game name of its first location.
 *
 * @param {object[]} locations
 * @returns {Array<{ key: string, game: string, gameNumber: number | null, locations: object[] }>}
 */
export function groupLocationsByGame(locations) {
  const groups = new Map()
  for (const location of [...locations].sort(compareLocations)) {
    const key = getGameKey(location)
    if (!groups.has(key)) {
      groups.set(key, { key, game: location.game, gameNumber: location.gameNumber, locations: [] })
    }
    groups.get(key).locations.push(location)
  }
  return [...groups.values()]
}

/**
 * Game options for SelectFilter, in game order. The value is the game key
 * (e.g. "2"), so the URL stays short: /locations?game=2
 *
 * @param {object[]} locations
 */
export function buildGameOptions(locations) {
  return groupLocationsByGame(locations).map((group) => ({
    value: group.key,
    label: group.game,
    count: group.locations.length,
  }))
}

/**
 * Search (name and game, any case) + game filter, in game order.
 *
 * @param {object[]} locations
 * @param {{ query?: string, game?: string }} filters game = a game key from buildGameOptions
 */
export function filterLocations(locations, { query = '', game = '' } = {}) {
  const q = lower(query)
  return [...locations]
    .filter(
      (location) =>
        (!q || lower(location.name).includes(q) || lower(location.game).includes(q)) &&
        (!game || getGameKey(location) === game),
    )
    .sort(compareLocations)
}

/*
 * Camera map for the locations of ONE game.
 *
 * The API has no floor plans, so this layout is GENERATED, not the real game
 * map: a central hallway runs down to the office ("YOU") at the bottom, and the
 * rooms sit in columns on both sides of it, each connected to the hallway.
 * 1 room: one centered room. Up to 8: one column per side. More: two per side.
 * All numbers are percentages of the map box, like the site's own camera map.
 */
const ROOMS_TOP = 4
const ROOMS_BOTTOM = 78
const ROW_GAP = 2.5
const HALL = { x: 44, w: 12 } // central hallway
const OFFICE = { x: 36, y: ROOMS_BOTTOM + 4, w: 28, h: 13 }
const SIDE_LEFT = { from: 3, to: 41 } // x range left of the hallway
const SIDE_RIGHT = { from: 59, to: 97 }
const COLUMN_GAP = 2 // between two columns on the same side
const MAX_ROW_HEIGHT = 24

/**
 * @param {object[]} locations Locations of one game.
 * @param {Map<number, string>} cameraIds From buildLocationCameraIds.
 * @returns {{ cameras: object[], rooms: object[], lines: object[], office: object, rowCount: number }}
 */
export function layoutCameraMap(locations, cameraIds) {
  const sorted = [...locations].sort(compareLocations)
  const n = sorted.length
  const rooms = []
  const lines = []
  const cameras = []

  const addCamera = (location, room) => {
    rooms.push(room)
    cameras.push({
      id: cameraIds.get(location.id) ?? String(location.id),
      label: location.name,
      feedName: location.name.toUpperCase(),
      to: `/locations/${location.id}`,
      mapPosition: { x: room.x + room.w / 2, y: room.y + room.h / 2 },
    })
  }

  let rowCount = 1
  let hallTop = ROOMS_TOP
  if (n === 1) {
    // One room: centered, with the hallway starting below it.
    const room = { x: 28, y: ROOMS_TOP + 6, w: 44, h: 30 }
    addCamera(sorted[0], room)
    hallTop = room.y + room.h
  } else if (n > 1) {
    const perSide = n > 8 ? 2 : 1
    // Column x ranges from left to right, around the hallway.
    const columns = [...splitSide(SIDE_LEFT, perSide), ...splitSide(SIDE_RIGHT, perSide)]
    rowCount = Math.ceil(n / columns.length)
    // Few rows: keep rooms a sensible size instead of stretching them over the whole map.
    const rowHeight = Math.min(MAX_ROW_HEIGHT, (ROOMS_BOTTOM - ROOMS_TOP - (rowCount - 1) * ROW_GAP) / rowCount)

    sorted.forEach((location, index) => {
      const column = columns[index % columns.length]
      const row = Math.floor(index / columns.length)
      const room = { x: column.from, y: ROOMS_TOP + row * (rowHeight + ROW_GAP), w: column.to - column.from, h: rowHeight }
      addCamera(location, room)

      // Doorway towards the hallway: to the hallway itself, or to the next room on the way.
      const middleY = room.y + room.h / 2
      const isLeft = column.to <= HALL.x
      const isInner = isLeft ? column.to === SIDE_LEFT.to : column.from === SIDE_RIGHT.from
      if (isLeft) {
        lines.push({ x1: room.x + room.w, y1: middleY, x2: isInner ? HALL.x : column.to + COLUMN_GAP, y2: middleY })
      } else {
        lines.push({ x1: room.x, y1: middleY, x2: isInner ? HALL.x + HALL.w : column.from - COLUMN_GAP, y2: middleY })
      }
    })
  }

  // The hallway runs down into the office ("YOU").
  rooms.unshift({ name: 'Hallway', x: HALL.x, y: hallTop, w: HALL.w, h: OFFICE.y - hallTop }, { name: 'Office', ...OFFICE })

  return {
    cameras,
    rooms,
    lines,
    // "YOU" links to the home page, which is the security office.
    office: { x: OFFICE.x + OFFICE.w / 2, y: OFFICE.y + OFFICE.h / 2, label: 'YOU', to: '/' },
    rowCount,
  }
}

/**
 * Splits one side of the hallway into 1 or 2 columns, from left to right
 * (so on the left side: outer then inner; on the right side: inner then outer).
 */
function splitSide(side, count) {
  if (count === 1) return [side]
  const width = (side.to - side.from - COLUMN_GAP) / 2
  const first = { from: side.from, to: side.from + width }
  const second = { from: first.to + COLUMN_GAP, to: side.to }
  return [first, second]
}
