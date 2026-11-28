// useCustomNight: the "Custom Night" simulation as a pure reducer plus one
// simulation interval. The dice are rolled with rollDie (random.js) in the
// hook and passed in with the actions, so the reducer itself stays pure.
//
// Every movement opportunity each animatronic rolls a 20-sided die: a roll
// <= its AI level moves it one step closer (AI 0 never moves, AI 20 always).
// At the office door the player rolls a 6-sided die: on Night N it must show
// at least N, or the night is lost.
import { useCallback, useEffect, useReducer } from 'react'
import { rollDie } from '../utils/random.js'
import {
  DOOR_STEP,
  NIGHT_COUNT,
  OPPORTUNITIES_PER_NIGHT,
  OPPORTUNITY_MS,
  hourLabel,
  requiredRoll,
  sideOf,
  stepName,
} from '../utils/customNight.js'

const LOG_SIZE = 40

/** The starting state: the setup screen, no night played yet. */
export function createSetup() {
  return {
    phase: 'setup', // setup | night | defend | nightDone | over | won
    picks: [], // [{ name, displayName, ai }]
    night: 1,
    opportunity: 0,
    positions: [0, 0, 0, 0],
    atDoor: [], // slots waiting at the door, in order
    speed: 1,
    paused: false,
    log: [],
    logId: 0,
    doorsSlammed: 0,
    lastRoll: null, // { value, needed, ok, key }
    caught: null, // { slot, key }
    nightsSurvived: 0,
    message: '',
  }
}

const addLog = (state, text) => ({
  ...state,
  log: [{ id: state.logId + 1, text }, ...state.log].slice(0, LOG_SIZE),
  logId: state.logId + 1,
})

function startNight(state, night) {
  return addLog(
    { ...state, phase: 'night', night, opportunity: 0, positions: [0, 0, 0, 0], atDoor: [], paused: false, message: `Night ${night} begins.` },
    `— NIGHT ${night} — roll at least ${requiredRoll(night)} to close the door`,
  )
}

// One movement opportunity: every animatronic rolls its d20.
function opportunity(state, rolls) {
  const time = hourLabel(state.opportunity)
  let next = state
  const positions = [...state.positions]
  const atDoor = [...state.atDoor]
  state.picks.forEach((pick, slot) => {
    if (positions[slot] >= DOOR_STEP) return
    const roll = rolls[slot]
    if (roll > pick.ai) return
    positions[slot] += 1
    const where = stepName(positions[slot], sideOf(slot))
    next = addLog(next, `${time} – ${pick.displayName} moved to ${where} (rolled ${roll} ≤ ${pick.ai})`)
    if (positions[slot] === DOOR_STEP) atDoor.push(slot)
  })
  const count = state.opportunity + 1
  next = { ...next, positions, atDoor, opportunity: count }
  if (atDoor.length > 0) {
    return { ...next, phase: 'defend', message: `${state.picks[atDoor[0]].displayName} is at the door! Roll to close it.` }
  }
  return count >= OPPORTUNITIES_PER_NIGHT ? finishNight(next) : next
}

// 6 AM: the next night, or the end of the week.
function finishNight(state) {
  if (state.night >= NIGHT_COUNT) {
    return { ...state, phase: 'won', nightsSurvived: NIGHT_COUNT, message: '5/5 nights – you survived the week!' }
  }
  return { ...state, phase: 'nightDone', nightsSurvived: state.night, message: `6 AM – Night ${state.night} complete.` }
}

// The player's door roll for the first animatronic at the door.
function defend(state, roll) {
  const [slot, ...rest] = state.atDoor
  const pick = state.picks[slot]
  const needed = requiredRoll(state.night)
  const ok = roll >= needed
  const lastRoll = { value: roll, needed, ok, key: (state.lastRoll?.key ?? 0) + 1 }
  if (!ok) {
    return addLog(
      {
        ...state,
        phase: 'over',
        lastRoll,
        caught: { slot, key: (state.caught?.key ?? 0) + 1 },
        nightsSurvived: state.night - 1,
        message: `You rolled ${roll}, you needed ${needed}. ${pick.displayName} got in.`,
      },
      `${hourLabel(state.opportunity)} – ${pick.displayName} got in (rolled ${roll} < ${needed})`,
    )
  }
  const positions = state.positions.map((position, index) => (index === slot ? 0 : position))
  let next = addLog(
    { ...state, positions, atDoor: rest, lastRoll, doorsSlammed: state.doorsSlammed + 1, message: `Door slammed! ${pick.displayName} backs away.` },
    `DOOR SLAMMED – ${pick.displayName} backs away (rolled ${roll} ≥ ${needed})`,
  )
  if (rest.length > 0) return { ...next, message: `${next.message} ${state.picks[rest[0]].displayName} is at the door too!` }
  next = { ...next, phase: 'night' }
  return next.opportunity >= OPPORTUNITIES_PER_NIGHT ? finishNight(next) : next
}

/** All Custom Night rules: one pure function, randomness comes in through the actions. */
export function customNightReducer(state, action) {
  switch (action.type) {
    case 'start':
      return startNight({ ...createSetup(), picks: action.picks, speed: state.speed }, 1)
    case 'tick':
      return state.phase === 'night' && !state.paused ? opportunity(state, action.rolls) : state
    case 'defend':
      return state.phase === 'defend' ? defend(state, action.roll) : state
    case 'nextNight':
      return state.phase === 'nightDone' ? startNight(state, state.night + 1) : state
    case 'setSpeed':
      return { ...state, speed: action.speed }
    case 'togglePause':
      return state.phase === 'night' || state.phase === 'defend' ? { ...state, paused: !state.paused } : state
    case 'setup':
      return { ...createSetup(), speed: state.speed }
    default:
      return state
  }
}

/** @param {{ visible: boolean }} options The simulation stops while the tab is hidden. */
export function useCustomNight({ visible }) {
  const [state, dispatch] = useReducer(customNightReducer, undefined, createSetup)

  // The one simulation interval: a movement opportunity every 2 s (1 s at 2x).
  const running = state.phase === 'night' && !state.paused && visible
  useEffect(() => {
    if (!running) return undefined
    const intervalId = setInterval(
      () => dispatch({ type: 'tick', rolls: [rollDie(20), rollDie(20), rollDie(20), rollDie(20)] }),
      OPPORTUNITY_MS / state.speed,
    )
    return () => clearInterval(intervalId)
  }, [running, state.speed])

  const start = useCallback((picks) => dispatch({ type: 'start', picks }), [])
  const defendDoor = useCallback(() => dispatch({ type: 'defend', roll: rollDie(6) }), [])
  const nextNight = useCallback(() => dispatch({ type: 'nextNight' }), [])
  const setSpeed = useCallback((speed) => dispatch({ type: 'setSpeed', speed }), [])
  const togglePause = useCallback(() => dispatch({ type: 'togglePause' }), [])
  const backToSetup = useCallback(() => dispatch({ type: 'setup' }), [])

  return { state, start, defendDoor, nextNight, setSpeed, togglePause, backToSetup }
}
