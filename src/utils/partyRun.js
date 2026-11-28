// Small pure helpers for Party Run (no React): reading a level map, walls,
// neighbours, patrol movement and collisions. The reducer in usePartyRun.js
// is built from these.

/** Direction name -> [dx, dy] on the tile grid. */
export const DIRECTIONS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}

/**
 * Reads a level map once: the rows plus where the start, the counters and the
 * tables are.
 *
 * @param {string[]} rows
 */
export function parseMap(rows) {
  const counters = []
  const tables = []
  let start = { x: 1, y: 1 }
  rows.forEach((row, y) => {
    ;[...row].forEach((tile, x) => {
      if (tile === 'S') start = { x, y }
      if (tile === 'K') counters.push({ x, y })
      if (tile === 'T') tables.push({ x, y })
    })
  })
  return { rows, width: rows[0].length, height: rows.length, start, counters, tables }
}

/** The tile character at x, y ("#" outside the map, so the edge acts as a wall). */
export function tileAt(map, x, y) {
  return map.rows[y]?.[x] ?? '#'
}

/** Walls and party tables block the way; everything else can be walked on. */
export function isWalkable(map, x, y) {
  const tile = tileAt(map, x, y)
  return tile !== '#' && tile !== 'T'
}

/** The four tiles around x, y (up, down, left, right). */
export function neighbours(x, y) {
  return Object.values(DIRECTIONS).map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
}

/** True when a and b touch on one side (not diagonally). */
export function isAdjacent(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1
}

/** One step from `position` in `direction`, or the same position if a wall is in the way. */
export function tryMove(map, position, direction) {
  const [dx, dy] = DIRECTIONS[direction]
  const next = { x: position.x + dx, y: position.y + dy }
  return isWalkable(map, next.x, next.y) ? next : position
}

/**
 * Turns patrol waypoints into the list of every tile on the loop. Waypoints
 * are joined with straight lines; the last one connects back to the first.
 * [[2,5],[2,8]] -> (2,5) (2,6) (2,7) (2,8) (2,7) (2,6)
 *
 * @param {Array<[number, number]>} waypoints
 */
export function expandPath(waypoints) {
  const tiles = []
  waypoints.forEach(([x, y], index) => {
    const [toX, toY] = waypoints[(index + 1) % waypoints.length]
    const stepX = Math.sign(toX - x)
    const stepY = Math.sign(toY - y)
    let cx = x
    let cy = y
    while (cx !== toX || cy !== toY) {
      tiles.push({ x: cx, y: cy })
      cx += stepX
      cy += stepY
    }
  })
  return tiles.length > 0 ? tiles : waypoints.map(([x, y]) => ({ x, y }))
}

/** A patrol ready to walk: its tiles, where it is and how fast it goes. */
export function createPatrol({ name, waypoints, speed, sprint = null }) {
  const path = expandPath(waypoints)
  return {
    name,
    path,
    index: 0,
    progress: 0, // part of the way to the next tile (0-1)
    speed,
    sprint, // { everyMs, forMs, speed } or null
    sprintTimer: sprint ? sprint.everyMs : 0,
    sprinting: false,
    position: path[0],
    previous: path[0],
  }
}

/** The patrol's speed right now (tiles per second). */
export const currentSpeed = (patrol) => (patrol.sprinting ? patrol.sprint.speed : patrol.speed)

/**
 * Moves a patrol forward by `dt` milliseconds along its path. Returns a new
 * object (the old one is not changed). A sprinting patrol (Foxy) switches
 * between walking and sprinting on its own timer.
 */
export function stepPatrol(patrol, dt) {
  let { sprintTimer, sprinting } = patrol
  if (patrol.sprint) {
    sprintTimer -= dt
    if (sprintTimer <= 0) {
      sprinting = !sprinting
      sprintTimer = sprinting ? patrol.sprint.forMs : patrol.sprint.everyMs
    }
  }
  const speed = sprinting ? patrol.sprint.speed : patrol.speed
  let progress = patrol.progress + (speed * dt) / 1000
  let index = patrol.index
  while (progress >= 1) {
    progress -= 1
    index = (index + 1) % patrol.path.length
  }
  return { ...patrol, sprintTimer, sprinting, progress, index, previous: patrol.position, position: patrol.path[index] }
}

/**
 * Did Freddy and the patrol meet? Either on the same tile, or they swapped
 * tiles in the same moment (walked through each other).
 */
export function collides(player, previousPlayer, patrol) {
  const same = (a, b) => a.x === b.x && a.y === b.y
  if (same(player, patrol.position)) return true
  return same(player, patrol.previous) && same(previousPlayer, patrol.position)
}
