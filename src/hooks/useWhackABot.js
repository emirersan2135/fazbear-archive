// useWhackABot: the rules of "Whack-a-Bot" as a pure reducer plus one game
// loop (requestAnimationFrame). The UI (WhackABot.jsx) reads the state and
// sends whacks.
//
// Rules: 45 s, 3 lives, 9 holes. Main Cast heads pop up for a short time;
// whack one = +10 (+ combo bonus). Golden Freddy pops up sometimes: whacking
// him costs a life, leaving him alone is right. Missing a normal head only
// resets the combo. Heads come faster and stay shorter as the time runs out.
import { useCallback, useEffect, useReducer } from 'react'

export const ROUND_MS = 45_000
export const WHACK_LIVES = 3
export const HOLE_COUNT = 9
const BONK_SHOW_MS = 250 // a whacked head stays visible this long (squash)
const GOLDEN_CHANCE = 0.12
const POINTS = 10

/** 0 at the start of the round, 1 at the end. */
const progressOf = (state) => 1 - state.timeLeft / ROUND_MS
/** A new head every 900 ms at first, every 400 ms at the end. */
export const spawnEveryMs = (progress) => 900 - 500 * progress
/** A head stays up 1300 ms at first, 650 ms at the end. */
export const upTimeMs = (progress) => 1300 - 650 * progress
/** Combo bonus: +5 per hit after the 2nd in a row, at most +25. */
export const comboBonus = (combo) => Math.min(25, Math.max(0, combo - 2) * 5)

/** A new 45 s round on the intro screen, with all holes empty. */
export function createRound(characterCount) {
  return {
    phase: 'intro', // intro | playing | over
    paused: false,
    characterCount, // how many normal heads there are to choose from
    timeLeft: ROUND_MS,
    lives: WHACK_LIVES,
    score: 0,
    combo: 0,
    holes: Array(HOLE_COUNT).fill(null), // null or { id, character, golden, upFor, bonked }
    spawnIn: 600,
    nextId: 1,
    lostReason: '',
    message: '',
    events: { bonk: 0, golden: 0 },
  }
}

function spawn(state, random) {
  const free = state.holes.map((hole, index) => (hole ? -1 : index)).filter((index) => index >= 0)
  if (free.length === 0) return state
  const holeIndex = free[Math.floor(random.hole * free.length)]
  const golden = random.golden < GOLDEN_CHANCE
  const head = {
    id: state.nextId,
    character: Math.floor(random.character * state.characterCount),
    golden,
    upFor: upTimeMs(progressOf(state)) * (golden ? 1.2 : 1),
    bonked: false,
  }
  const holes = state.holes.map((hole, index) => (index === holeIndex ? head : hole))
  return { ...state, holes, nextId: state.nextId + 1 }
}

function tick(state, dt, random) {
  if (state.phase !== 'playing' || state.paused) return state
  const timeLeft = state.timeLeft - dt
  if (timeLeft <= 0) return { ...state, timeLeft: 0, phase: 'over', lostReason: 'time', message: 'Time up!' }

  let combo = state.combo
  const holes = state.holes.map((hole) => {
    if (!hole) return null
    const upFor = hole.upFor - dt
    if (upFor > 0) return { ...hole, upFor }
    // A normal head went down without being whacked: the combo is broken.
    if (!hole.bonked && !hole.golden) combo = 0
    return null
  })
  let next = { ...state, timeLeft, holes, combo, spawnIn: state.spawnIn - dt }
  if (next.spawnIn <= 0) {
    next = spawn(next, random)
    next.spawnIn = spawnEveryMs(progressOf(next)) * (0.7 + random.delay * 0.6)
  }
  return next
}

function whack(state, holeIndex) {
  const hole = state.holes[holeIndex]
  if (state.phase !== 'playing' || state.paused || !hole || hole.bonked) return state
  const holes = state.holes.map((other, index) => (index === holeIndex ? { ...other, bonked: true, upFor: BONK_SHOW_MS } : other))
  if (hole.golden) {
    const lives = state.lives - 1
    return {
      ...state,
      holes,
      lives,
      combo: 0,
      message: "It's me. You hit Golden Freddy: -1 life.",
      events: { ...state.events, golden: state.events.golden + 1 },
      ...(lives <= 0 ? { phase: 'over', lostReason: 'lives' } : {}),
    }
  }
  const combo = state.combo + 1
  const points = POINTS + comboBonus(combo)
  return {
    ...state,
    holes,
    combo,
    score: state.score + points,
    message: `Bonk! +${points}${combo >= 3 ? ` (combo x${combo})` : ''}`,
    events: { ...state.events, bonk: state.events.bonk + 1 },
  }
}

/** All Whack-a-Bot rules: one pure function, randomness comes in through the actions. */
export function whackReducer(state, action) {
  switch (action.type) {
    case 'tick':
      return tick(state, action.dt, action.random)
    case 'whack':
      return whack(state, action.hole)
    case 'start':
      return state.phase === 'intro' ? { ...state, phase: 'playing', message: 'Go!' } : state
    case 'togglePause':
      return state.phase === 'playing' ? { ...state, paused: !state.paused } : state
    case 'restart':
      return { ...createRound(state.characterCount), phase: 'playing' }
    default:
      return state
  }
}

/**
 * @param {number} characterCount Number of normal heads (Main Cast without Golden Freddy).
 * @param {{ visible: boolean }} options The loop stops while the tab is hidden.
 */
export function useWhackABot(characterCount, { visible }) {
  const [state, dispatch] = useReducer(whackReducer, characterCount, createRound)

  // One game loop while playing; cancelled on pause, game over, exit and unmount.
  const running = state.phase === 'playing' && !state.paused && visible
  useEffect(() => {
    if (!running) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function loop(now) {
      const dt = Math.min(100, now - last)
      last = now
      dispatch({ type: 'tick', dt, random: { hole: Math.random(), golden: Math.random(), character: Math.random(), delay: Math.random() } })
      frame = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(frame)
  }, [running])

  const whackHole = useCallback((hole) => dispatch({ type: 'whack', hole }), [])
  const start = useCallback(() => dispatch({ type: 'start' }), [])
  const togglePause = useCallback(() => dispatch({ type: 'togglePause' }), [])
  const restart = useCallback(() => dispatch({ type: 'restart' }), [])

  return { state, whackHole, start, togglePause, restart }
}
