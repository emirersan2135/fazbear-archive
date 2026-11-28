// useDoorDuty: the rules of "Door Duty" as a pure reducer, driven by ONE
// game-loop interval (every 100 ms a "tick" action moves the night forward).
// The UI (DoorDuty.jsx) only reads the state and toggles doors and lights.
//
// A night is 72 s (12 AM -> 6 AM, 12 s per in-game hour). Animatronics visit
// the left or right door; the player has a short reaction window to close it.
// Open door at the end of the window = caught (-1 of 3 lives). Power drains all
// the time, faster for every closed door and every light; 0 % = power out.
// Every hour there are more visits and the window gets shorter.
import { useCallback, useEffect, useReducer } from 'react'

export const NIGHT_MS = 72000
export const HOUR_MS = 12000
export const DUTY_LIVES = 3
const TICK_MS = 100

// Power use in % per second (base + per closed door + per light that is on).
const DRAIN = { base: 0.3, door: 0.55, light: 0.35 }
const SAFE_POINTS = 100

/** Seconds of warning before the visitor checks the door: 3.2 s at 12 AM, down to 1.7 s. */
export const reactionWindowMs = (hour) => Math.max(1700, 3200 - hour * 300)
/** Time between visits: 8 s at 12 AM, down to 3.5 s. */
const visitGapMs = (hour) => Math.max(3500, 8000 - hour * 900)

/** "12 AM", "1 AM" ... "6 AM" */
export const formatHour = (hour) => `${hour === 0 ? 12 : hour} AM`

/** A fresh night at 12 AM with full power, open doors and no visitors. */
export function createNight(castNames) {
  return {
    castNames, // display names of the possible visitors
    phase: 'playing', // playing | won | lost
    lostReason: '', // caught | power
    elapsed: 0,
    power: 100,
    lives: DUTY_LIVES,
    score: 0,
    doors: { left: false, right: false }, // true = closed
    lights: { left: false, right: false }, // true = on
    visitors: { left: null, right: null }, // { index, remaining } while someone is at that door
    nextVisitIn: 4000,
    message: 'Your shift starts. Watch both doors.',
    footsteps: 0, // increases on every new visit (the UI plays a sound)
    safe: 0, // increases on every "SAFE!"
    caught: null, // { index, key } for the jumpscare
  }
}

const hourOf = (state) => Math.min(5, Math.floor(state.elapsed / HOUR_MS))

// Something happens at the end of a reaction window.
function resolveVisit(state, side) {
  const visitor = state.visitors[side]
  const visitors = { ...state.visitors, [side]: null }
  const name = state.castNames[visitor.index]
  if (state.doors[side]) {
    return { ...state, visitors, score: state.score + SAFE_POINTS, safe: state.safe + 1, message: `SAFE! ${name} leaves the ${side} door.` }
  }
  const lives = state.lives - 1
  return {
    ...state,
    visitors,
    lives,
    caught: { index: visitor.index, key: (state.caught?.key ?? 0) + 1 },
    message: `${name} got in through the ${side} door!`,
    ...(lives <= 0 ? { phase: 'lost', lostReason: 'caught' } : {}),
  }
}

function tick(state, { dt, random }) {
  if (state.phase !== 'playing') return state
  let next = { ...state, elapsed: state.elapsed + dt }

  // 6 AM: survived. Score: what was earned + lives and power left.
  if (next.elapsed >= NIGHT_MS) {
    return {
      ...next,
      elapsed: NIGHT_MS,
      phase: 'won',
      score: next.score + next.lives * 500 + Math.round(next.power) * 10,
      message: '6 AM! Your shift is over.',
    }
  }

  // Power drain, like the original game: more doors and lights = faster.
  const { doors, lights } = next
  const perSecond =
    DRAIN.base + DRAIN.door * (Number(doors.left) + Number(doors.right)) + DRAIN.light * (Number(lights.left) + Number(lights.right))
  next.power = Math.max(0, next.power - (perSecond * dt) / 1000)
  if (next.power <= 0) {
    return {
      ...next,
      phase: 'lost',
      lostReason: 'power',
      doors: { left: false, right: false },
      lights: { left: false, right: false },
      message: 'The power is out…',
    }
  }

  // Reaction windows count down; at zero the visitor tries the door.
  for (const side of ['left', 'right']) {
    const visitor = next.visitors[side]
    if (!visitor) continue
    const remaining = visitor.remaining - dt
    next = remaining <= 0 ? resolveVisit(next, side) : { ...next, visitors: { ...next.visitors, [side]: { ...visitor, remaining } } }
    if (next.phase !== 'playing') return next
  }

  // A new visit (random values come in with the action, so this stays pure).
  next.nextVisitIn -= dt
  if (next.nextVisitIn <= 0) {
    const side = random.side < 0.5 ? 'left' : 'right'
    const hour = hourOf(next)
    if (!next.visitors[side] && next.castNames.length > 0) {
      const index = Math.floor(random.character * next.castNames.length)
      next = {
        ...next,
        visitors: { ...next.visitors, [side]: { index, remaining: reactionWindowMs(hour) } },
        footsteps: next.footsteps + 1,
        message: `You hear footsteps on the ${side}…`,
      }
    }
    next.nextVisitIn = visitGapMs(hour) * (0.75 + random.delay * 0.5)
  }
  return next
}

/** All Door Duty rules: one pure function, randomness comes in through the actions. */
export function doorDutyReducer(state, action) {
  switch (action.type) {
    case 'restart':
      return createNight(action.castNames)
    case 'tick':
      return tick(state, action)
    case 'toggleDoor':
      if (state.phase !== 'playing') return state
      return { ...state, doors: { ...state.doors, [action.side]: !state.doors[action.side] } }
    case 'toggleLight':
      if (state.phase !== 'playing') return state
      return { ...state, lights: { ...state.lights, [action.side]: !state.lights[action.side] } }
    default:
      return state
  }
}

/**
 * @param {string[]} castNames Display names of the Main Cast.
 * @param {{ paused: boolean }} options The loop stops while paused (tab hidden).
 */
export function useDoorDuty(castNames, { paused }) {
  const [state, dispatch] = useReducer(doorDutyReducer, castNames, createNight)

  // The one game loop. It only runs while the night is on and the tab is visible;
  // the cleanup stops it on pause, on game over and when the game closes.
  const running = state.phase === 'playing' && !paused
  useEffect(() => {
    if (!running) return undefined
    const intervalId = setInterval(() => {
      dispatch({
        type: 'tick',
        dt: TICK_MS,
        random: { side: Math.random(), character: Math.random(), delay: Math.random() },
      })
    }, TICK_MS)
    return () => clearInterval(intervalId)
  }, [running])

  const toggleDoor = useCallback((side) => dispatch({ type: 'toggleDoor', side }), [])
  const toggleLight = useCallback((side) => dispatch({ type: 'toggleLight', side }), [])
  const restart = useCallback(() => dispatch({ type: 'restart', castNames }), [castNames])

  return { state, hour: hourOf(state), toggleDoor, toggleLight, restart }
}
