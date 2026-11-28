// usePartyRun: the rules of Party Run as a pure reducer, driven by ONE game
// loop (requestAnimationFrame sends a "tick" with the time since the last frame).
// The UI (PartyRun.jsx) only reads the state and sends key presses.
//
// Rules: walk onto the kitchen counter to pick up a cake (one at a time), then
// stand next to a waiting party table to deliver it. Tables start waiting one
// after another; a child whose patience runs out costs a life. Touching a
// patrolling animatronic costs a life and sends Freddy back to the start with a
// short invincibility. Reach the level's delivery goal before the time is up.
import { useCallback, useEffect, useReducer } from 'react'
import { PARTY_RUN_LEVELS } from '../utils/partyRunMaps.js'
import { collides, createPatrol, isAdjacent, parseMap, stepPatrol, tileAt, tryMove } from '../utils/partyRun.js'

export const START_LIVES = 3
export const STEP_MS = 135 // one tile every 135 ms while a key is held (~7.4 tiles per second)
export const LEVEL_COUNT = PARTY_RUN_LEVELS.length
const INVINCIBLE_MS = 2000
const HAPPY_MS = 4000 // a served child stays happy this long before the table is free again
const DELIVERY_POINTS = 100
const PATIENCE_BONUS = 100 // x the share of patience left
const TIME_BONUS_PER_SECOND = 10
const LIFE_BONUS = 500

/** Everything for one level; score and lives come from the run so far. */
function loadLevel(levelIndex, { score, lives }) {
  const level = PARTY_RUN_LEVELS[levelIndex]
  const map = parseMap(level.rows)
  return {
    phase: 'playing', // intro | playing | levelDone | over | won
    paused: false,
    levelIndex,
    level,
    map,
    player: map.start,
    previousPlayer: map.start,
    held: null, // the direction key that is held down
    stepCooldown: 0,
    carrying: false,
    patrols: level.patrols.map(createPatrol),
    // state: empty | waiting | happy
    tables: map.tables.map((table) => ({ ...table, state: 'empty', patience: 0, happyFor: 0 })),
    newTableIn: 0, // the first table starts waiting right away
    timeLeft: level.timeLimitMs,
    deliveries: 0,
    lives,
    score,
    levelPoints: 0,
    invincible: 0,
    lostReason: '', // time | caught | upset
    breakdown: null, // shown on LEVEL COMPLETE / the ending
    message: `Level ${levelIndex + 1}: deliver ${level.goal} cakes.`,
    // Counters the UI watches to play sounds and the red flash.
    events: { pickup: 0, deliver: 0, hit: 0, upset: 0 },
  }
}

/** A new run: level 1, full lives, waiting on the intro screen. */
export function createRun() {
  return { ...loadLevel(0, { score: 0, lives: START_LIVES }), phase: 'intro', message: 'Press Enter or Start.' }
}

const loseLife = (state, reason, message) => ({
  ...state,
  lives: state.lives - 1,
  message,
  ...(state.lives - 1 <= 0 ? { phase: 'over', lostReason: reason } : {}),
})

// Freddy moves one tile (if a key is held and the step timer allows it).
function movePlayer(state, dt) {
  let { stepCooldown } = state
  stepCooldown -= dt
  if (!state.held) return { ...state, stepCooldown: Math.max(0, stepCooldown), previousPlayer: state.player }
  if (stepCooldown > 0) return { ...state, stepCooldown, previousPlayer: state.player }

  const player = tryMove(state.map, state.player, state.held)
  let next = { ...state, previousPlayer: state.player, player, stepCooldown: Math.max(0, stepCooldown + STEP_MS) }
  // Picking up a cake: walk onto the counter with empty hands.
  if (!next.carrying && tileAt(next.map, player.x, player.y) === 'K') {
    next = { ...next, carrying: true, message: 'Cake picked up!', events: { ...next.events, pickup: next.events.pickup + 1 } }
  }
  return next
}

// Touching a patrol: -1 life, back to the start, briefly invincible.
function checkPatrols(state) {
  if (state.invincible > 0) return state
  const hit = state.patrols.find((patrol) => collides(state.player, state.previousPlayer, patrol))
  if (!hit) return state
  const next = loseLife(state, 'caught', `${hit.name} caught you! Back to the stage.`)
  return {
    ...next,
    player: state.map.start,
    previousPlayer: state.map.start,
    carrying: false,
    invincible: INVINCIBLE_MS,
    events: { ...state.events, hit: state.events.hit + 1 },
  }
}

// Delivering: next to the waiting table with the least patience left.
function tryDeliver(state) {
  if (!state.carrying) return state
  const waiting = state.tables
    .map((table, index) => ({ table, index }))
    .filter(({ table }) => table.state === 'waiting' && isAdjacent(table, state.player))
    .sort((a, b) => a.table.patience - b.table.patience)[0]
  if (!waiting) return state

  const share = waiting.table.patience / state.level.patienceMs
  const points = DELIVERY_POINTS + Math.round(share * PATIENCE_BONUS)
  const tables = state.tables.map((table, index) => (index === waiting.index ? { ...table, state: 'happy', happyFor: HAPPY_MS } : table))
  return {
    ...state,
    tables,
    carrying: false,
    deliveries: state.deliveries + 1,
    score: state.score + points,
    levelPoints: state.levelPoints + points,
    message: `Delivered! +${points}`,
    events: { ...state.events, deliver: state.events.deliver + 1 },
  }
}

// Patience runs down; served tables become free again after a while.
function updateTables(state, dt) {
  let next = state
  const tables = state.tables.map((table) => {
    if (table.state === 'happy') {
      const happyFor = table.happyFor - dt
      return happyFor <= 0 ? { ...table, state: 'empty', happyFor: 0 } : { ...table, happyFor }
    }
    if (table.state !== 'waiting') return table
    const patience = table.patience - dt
    if (patience > 0) return { ...table, patience }
    // Out of patience: -1 life, the table starts over (empty, waits again later).
    next = {
      ...loseLife(next, 'upset', 'A child got upset and left the party!'),
      events: { ...next.events, upset: next.events.upset + 1 },
    }
    return { ...table, state: 'empty', patience: 0 }
  })
  return { ...next, tables }
}

// Every few seconds another table starts waiting (random value comes with the action).
function startNextTable(state, dt, random) {
  const newTableIn = state.newTableIn - dt
  if (newTableIn > 0) return { ...state, newTableIn }
  const free = state.tables.map((table, index) => ({ table, index })).filter(({ table }) => table.state === 'empty')
  if (free.length === 0) return { ...state, newTableIn: 1000 } // all busy: try again in a second
  const chosen = free[Math.floor(random * free.length)].index
  const tables = state.tables.map((table, index) =>
    index === chosen ? { ...table, state: 'waiting', patience: state.level.patienceMs } : table,
  )
  return { ...state, tables, newTableIn: state.level.newTableEveryMs }
}

// The goal is reached: LEVEL COMPLETE, or the ending after the last level.
function finishLevel(state) {
  const timeBonus = Math.ceil(state.timeLeft / 1000) * TIME_BONUS_PER_SECOND
  const last = state.levelIndex + 1 >= LEVEL_COUNT
  const lifeBonus = last ? state.lives * LIFE_BONUS : 0
  return {
    ...state,
    phase: last ? 'won' : 'levelDone',
    held: null,
    score: state.score + timeBonus + lifeBonus,
    breakdown: { deliveries: state.deliveries, deliveryPoints: state.levelPoints, timeBonus, lifeBonus },
    message: last ? 'Every table got cake!' : `Level ${state.levelIndex + 1} complete!`,
  }
}

function tick(state, dt, random) {
  if (state.phase !== 'playing' || state.paused) return state

  const timeLeft = state.timeLeft - dt
  if (timeLeft <= 0) return { ...state, timeLeft: 0, phase: 'over', lostReason: 'time', held: null, message: "Time's up!" }

  let next = { ...state, timeLeft, invincible: Math.max(0, state.invincible - dt) }
  next = movePlayer(next, dt)
  next = { ...next, patrols: next.patrols.map((patrol) => stepPatrol(patrol, dt)) }
  next = checkPatrols(next)
  if (next.phase !== 'playing') return next
  next = tryDeliver(next)
  next = updateTables(next, dt)
  if (next.phase !== 'playing') return next
  next = startNextTable(next, dt, random)
  return next.deliveries >= next.level.goal ? finishLevel(next) : next
}

/** All Party Run rules: one pure function, randomness comes in through the actions. */
export function partyRunReducer(state, action) {
  switch (action.type) {
    case 'tick':
      return tick(state, action.dt, action.random)
    case 'start':
      return state.phase === 'intro' ? { ...state, phase: 'playing', message: `Level 1: deliver ${state.level.goal} cakes.` } : state
    case 'press':
      // A new direction moves right away; holding it keeps moving.
      return state.held === action.direction ? state : { ...state, held: action.direction, stepCooldown: 0 }
    case 'release':
      return action.direction === undefined || state.held === action.direction ? { ...state, held: null } : state
    case 'togglePause':
      return state.phase === 'playing' ? { ...state, paused: !state.paused, held: null } : state
    case 'nextLevel':
      return state.phase === 'levelDone' ? loadLevel(state.levelIndex + 1, state) : state
    case 'restart':
      return loadLevel(0, { score: 0, lives: START_LIVES })
    default:
      return state
  }
}

/**
 * @param {{ visible: boolean }} options The loop stops while the tab is hidden.
 */
export function usePartyRun({ visible }) {
  const [state, dispatch] = useReducer(partyRunReducer, undefined, createRun)

  // The one game loop: runs only while playing, not paused and the tab is visible.
  // The cleanup cancels the next frame (pause, game over, exit, unmount).
  const running = state.phase === 'playing' && !state.paused && visible
  useEffect(() => {
    if (!running) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function loop(now) {
      // Never more than 100 ms at once (e.g. after a slow frame).
      const dt = Math.min(100, now - last)
      last = now
      dispatch({ type: 'tick', dt, random: Math.random() })
      frame = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(frame)
  }, [running])

  const press = useCallback((direction) => dispatch({ type: 'press', direction }), [])
  const release = useCallback((direction) => dispatch({ type: 'release', direction }), [])
  const start = useCallback(() => dispatch({ type: 'start' }), [])
  const togglePause = useCallback(() => dispatch({ type: 'togglePause' }), [])
  const nextLevel = useCallback(() => dispatch({ type: 'nextLevel' }), [])
  const restart = useCallback(() => dispatch({ type: 'restart' }), [])

  return { state, press, release, start, togglePause, nextLevel, restart }
}
