// Numbers and small helpers for "Custom Night" (no React).
//
// Each of the 4 chosen animatronics walks one path toward the office:
// Show Stage -> Hall -> Hall Corner -> office door. Slots 1 and 3 come down
// the West Hall (left door), slots 2 and 4 down the East Hall (right door).

export const MIN_AI = 0
export const MAX_AI = 20
export const NIGHT_COUNT = 5
export const HOURS = 6 // 12 AM -> 6 AM
export const OPPORTUNITIES_PER_HOUR = 3
export const OPPORTUNITY_MS = 2000 // one movement opportunity every 2 s at 1x speed
export const OPPORTUNITIES_PER_NIGHT = HOURS * OPPORTUNITIES_PER_HOUR
export const DOOR_STEP = 3 // the last step of the path: the office door

export const DEFAULT_PICKS = ['Freddy Fazbear', 'Bonnie', 'Chica', 'Foxy']
export const PRESETS = [
  { label: 'Easy (2/2/2/2)', ai: [2, 2, 2, 2] },
  { label: 'Classic (5/5/5/5)', ai: [5, 5, 5, 5] },
  { label: '4/20 mode (20/20/20/20)', ai: [20, 20, 20, 20] },
]

/** Slots 0 and 2 use the west side, 1 and 3 the east side. */
export const sideOf = (slot) => (slot % 2 === 0 ? 'west' : 'east')

/** The name of a step on the path, e.g. "the West Hall". */
export function stepName(step, side) {
  const hall = side === 'west' ? 'West' : 'East'
  return ['the Show Stage', `the ${hall} Hall`, `the ${hall} Hall Corner`, `the ${side === 'west' ? 'left' : 'right'} office door`][step]
}

/** The author's dice rule: on Night N the six-sided die must show at least N. */
export const requiredRoll = (night) => night

/** "12 AM", "1 AM" ... "6 AM" for an opportunity number. */
export function hourLabel(opportunity) {
  const hour = Math.min(HOURS, Math.floor(opportunity / OPPORTUNITIES_PER_HOUR))
  return `${hour === 0 ? 12 : hour} AM`
}

// The best result is stored as one number so it fits the shared best-score
// storage: nights survived first, then the total AI (0-80) as a tie-breaker.
export const encodeResult = (nights, totalAi) => nights * 100 + totalAi
/** The opposite of encodeResult: 304 -> { nights: 3, totalAi: 4 }. */
export const decodeResult = (score) => ({ nights: Math.floor(score / 100), totalAi: score % 100 })
