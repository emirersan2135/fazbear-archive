// State of the office scene (doors, lights, who is in the room, power) as one
// pure reducer. The scene component dispatches actions and schedules the
// timers; this file has no React and no side effects, so it is easy to follow.

// Who stands in which doorway (decided by the author): Foxy left, Chica right.
export const DOORWAY_CHARACTER = { left: 'foxy', right: 'chica' }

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

function toggleDoor(state, side) {
  const closing = !state.doors[side]
  const name = DOORWAY_CHARACTER[side]
  const doors = { ...state.doors, [side]: closing }
  if (!closing) return { ...state, doors, caption: `The ${side} door opens.` }
  // Closing the door sends the animatronic in that doorway away.
  const wasThere = !state.away[name]
  return {
    ...state,
    doors,
    away: { ...state.away, [name]: true },
    caption: wasThere ? `The ${side} door slams shut. ${DISPLAY[name]} leaves.` : `The ${side} door slams shut.`,
  }
}

function toggleLight(state, side) {
  const on = !state.lights[side]
  const name = DOORWAY_CHARACTER[side]
  let caption = `The ${side} light turns off.`
  if (on && state.doors[side]) caption = `The ${side} door is closed.`
  else if (on) caption = state.away[name] ? `The ${side} hall is empty.` : `${DISPLAY[name]} is in the ${side} doorway!`
  return { ...state, lights: { ...state.lights, [side]: on }, caption }
}

function returnCharacter(state, name) {
  const side = Object.keys(DOORWAY_CHARACTER).find((key) => DOORWAY_CHARACTER[key] === name)
  // A closed door keeps a doorway animatronic out.
  if (side && state.doors[side]) return state
  return {
    ...state,
    away: { ...state.away, [name]: false },
    caption: side ? `Something moves in the ${side} doorway…` : state.caption,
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
      // Freddy or Bonnie: the lamp flickers and they step back into the dark.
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
