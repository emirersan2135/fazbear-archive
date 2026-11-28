// The eight prizes of the PRIZES! counter in the arcade: two per game (a normal
// and a hard goal), each a plush of a Main Cast character (its API image).
// The numbers come from the scoring code of each game.
//
// A note from me: Freddy Fazbear's Pizza had a prize corner where kids traded
// tickets for plushies, and the plushies came back in later games, like the
// plush collection of FNaF 4 and Freddy's plush in the FNaF 4 bedroom. So the
// arcade gives you plushies for good results.

export const WHACK_SCORE_GOAL = 500
export const WHACK_HARD_SCORE_GOAL = 1200
export const CUSTOM_HARD_MIN_AI = 10

export const PRIZES = [
  { id: 'partyrun-normal', game: 'partyrun', plush: 'Freddy Fazbear', goal: 'Party Run: finish all 3 levels.' },
  { id: 'partyrun-hard', game: 'partyrun', plush: 'Chica', goal: 'Party Run: finish all 3 levels without losing a life.' },
  { id: 'doors-normal', game: 'doors', plush: 'Bonnie', goal: 'Door Duty: reach 6 AM.' },
  { id: 'doors-hard', game: 'doors', plush: 'Foxy', goal: 'Door Duty: reach 6 AM without losing a life.' },
  { id: 'whack-normal', game: 'whack', plush: 'Toy Chica', goal: `Whack-a-Bot: score ${WHACK_SCORE_GOAL} or more.` },
  {
    id: 'whack-hard',
    game: 'whack',
    plush: 'Mangle',
    goal: `Whack-a-Bot: score ${WHACK_HARD_SCORE_GOAL} or more without hitting Golden Freddy.`,
  },
  { id: 'custom-normal', game: 'custom', plush: 'Puppet', goal: 'Custom Night: survive Night 1.' },
  {
    id: 'custom-hard',
    game: 'custom',
    plush: 'Golden Freddy',
    goal: `Custom Night: survive all 5 nights with every AI level at ${CUSTOM_HARD_MIN_AI} or higher.`,
  },
]

export const PRIZE_IDS = PRIZES.map((prize) => prize.id)

/**
 * Which prizes a finished game result wins (ids). Results (sent by each game):
 *   partyrun: { levelsDone, perfect }   doors: { won, perfect }
 *   whack: { score, lives, goldenHits } custom: { nights, ais }
 */
export function prizesForResult(game, result) {
  const won = []
  if (game === 'partyrun' && result.levelsDone >= 3) {
    won.push('partyrun-normal')
    if (result.perfect) won.push('partyrun-hard')
  }
  if (game === 'doors' && result.won) {
    won.push('doors-normal')
    if (result.perfect) won.push('doors-hard')
  }
  if (game === 'whack') {
    if (result.score >= WHACK_SCORE_GOAL) won.push('whack-normal')
    if (result.score >= WHACK_HARD_SCORE_GOAL && result.goldenHits === 0) won.push('whack-hard')
  }
  if (game === 'custom' && result.nights >= 1) {
    won.push('custom-normal')
    if (result.nights >= 5 && result.ais.every((ai) => ai >= CUSTOM_HARD_MIN_AI)) won.push('custom-hard')
  }
  return won
}
