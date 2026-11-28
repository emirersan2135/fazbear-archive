// State of the office scene (doors, lights, who is in the room, power) as one
// pure reducer. The scene component dispatches actions and schedules the
// timers; this file has no React and no side effects, so it is easy to follow.

// Who waits in which doorway (decided by the author), like in FNaF 1:
// Bonnie and Foxy at the left door (west hall), Freddy and Chica at the right
// door (east hall). "back" = higher, smaller, peeking from behind the frame;
// "front" = lower and closer. After a door opens they return in this order.
export const DOORWAYS = {
  left: [
    { name: 'bonnie', slot: 'back' },
    { name: 'foxy', slot: 'front' },
  ],
  right: [
    { name: 'freddy', slot: 'back' },
    { name: 'chica', slot: 'front' },
  ],
}

/** 'left' or 'right' for a character name. */
export function getDoorwayOf(name) {
  return Object.keys(DOORWAYS).find((side) => DOORWAYS[side].some((entry) => entry.name === name))
}

// ["Bonnie", "Foxy"] -> "Bonnie and Foxy"
const joinNames = (names) => names.join(' and ')

// Eye positions measured on the API portraits (percent of the 3:4 image box),
// used for the glowing eyes in the dark. Foxy has one eye under his patch.
export const EYES = {
  freddy: [
    [38, 37],
    [67, 37],
  ],
  bonnie: [
    [25, 34],
    [57, 34],
  ],
  chica: [
    [37, 40],
    [72, 40],
  ],
  foxy: [[63, 42]],
}

export const DISPLAY = { foxy: 'Foxy', chica: 'Chica', freddy: 'Freddy', bonnie: 'Bonnie' }

export const initialOfficeState = {
  doors: { left: false, right: false }, // true = closed
  lights: { left: false, right: false }, // true = on
  away: { foxy: false, chica: false, freddy: false, bonnie: false }, // true = left the room
  flicker: 0, // increases on every lamp flicker (restarts the animation)
  power: 99,
  caption: '',
}

/** Power usage bars: 1 base + 1 per closed door + 1 per light that is on (1-5). */
export function getUsage(state) {
  const { doors, lights } = state
  return 1 + Number(doors.left) + Number(doors.right) + Number(lights.left) + Number(lights.right)
}

// The characters of a doorway that are standing there right now, as display names.
function presentAt(state, side) {
  return DOORWAYS[side].filter(({ name }) => !state.away[name]).map(({ name }) => DISPLAY[name])
}

function toggleDoor(state, side) {
  const closing = !state.doors[side]
  const doors = { ...state.doors, [side]: closing }
  if (!closing) return { ...state, doors, caption: `The ${side} door opens.` }
  // Closing the door sends everyone in that doorway away.
  const leaving = presentAt(state, side)
  const away = { ...state.away }
  DOORWAYS[side].forEach(({ name }) => {
    away[name] = true
  })
  const verb = leaving.length === 1 ? 'leaves' : 'leave'
  return {
    ...state,
    doors,
    away,
    caption: leaving.length
      ? `The ${side} door slams shut. ${joinNames(leaving)} ${verb}.`
      : `The ${side} door slams shut.`,
  }
}

function toggleLight(state, side) {
  const on = !state.lights[side]
  let caption = `The ${side} light turns off.`
  if (on && state.doors[side]) caption = `The ${side} door is closed.`
  else if (on) {
    const present = presentAt(state, side)
    if (present.length === 0) caption = `The ${side} hall is empty.`
    else caption = `${joinNames(present)} ${present.length === 1 ? 'is' : 'are'} at the ${side} door.`
  }
  return { ...state, lights: { ...state.lights, [side]: on }, caption }
}

function returnCharacter(state, name) {
  const side = getDoorwayOf(name)
  // A closed door keeps the animatronics out.
  if (!side || state.doors[side] || !state.away[name]) return state
  return {
    ...state,
    away: { ...state.away, [name]: false },
    caption: `Something moves in the ${side} doorway…`,
  }
}

/**
 * @param {typeof initialOfficeState} state
 * @param {{ type: string, side?: 'left' | 'right', name?: string }} action
 */
export function officeReducer(state, action) {
  switch (action.type) {
    case 'toggleDoor':
      return toggleDoor(state, action.side)
    case 'toggleLight':
      return toggleLight(state, action.side)
    case 'returnCharacter':
      return returnCharacter(state, action.name)
    case 'poke':
      // A clicked animatronic: the lamp flickers and it steps back into the dark.
      return {
        ...state,
        away: { ...state.away, [action.name]: true },
        flicker: state.flicker + 1,
        caption: `${DISPLAY[action.name]} steps back into the dark.`,
      }
    case 'drain':
      // Visual only: drains a little faster with more usage, never below 1%.
      return { ...state, power: Math.max(1, state.power - getUsage(state) * 0.5) }
    default:
      return state
  }
}
