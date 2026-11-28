// The seven "stars" of the site and the small rules behind them (no React).
//
// A note from me: in FNaF the title screen gets a star for every big goal you
// reach, like finishing all the nights. I liked that small reward, so the site
// has seven stars too: they fill up while you explore the archive, find the
// easter eggs and survive the arcade.

export const ACHIEVEMENTS = [
  {
    id: 'contract',
    title: 'Night shift signed',
    hint: 'Sign the night shift contract in the office.',
    description: 'You signed the pink contract on the office desk.',
  },
  {
    id: 'cameras',
    title: 'All cameras checked',
    hint: 'Visit all six main sections (CAM 01–06).',
    description: 'You checked every camera from CAM 01 to CAM 06.',
  },
  {
    id: 'phone',
    title: 'Message received',
    hint: 'Listen to the phone call until the end.',
    description: 'You listened to every recorded message.',
  },
  {
    id: 'golden',
    title: "IT'S ME",
    hint: 'Something golden sometimes appears in a corner…',
    description: 'You found and clicked Golden Freddy.',
  },
  {
    id: 'bite',
    title: "The Bite of '87",
    hint: 'Type a certain year anywhere on the site.',
    description: "You typed 1987 and saw the Bite of '87.",
  },
  {
    id: 'defense',
    title: 'Survival expert',
    hint: 'Use the mask, the flashlight and the music box on the character pages.',
    description: 'You used all three defenses: mask, flashlight and music box.',
  },
  {
    id: 'arcade',
    title: '6 AM in the arcade',
    hint: 'Win any game in the arcade.',
    description: 'You won a game in the Fazbear Arcade.',
  },
]

export const ACHIEVEMENT_IDS = ACHIEVEMENTS.map((achievement) => achievement.id)

// "All cameras checked": the six main sections (CAM 01–06, see cameras.js).
export const MAIN_CAMERA_IDS = ['01', '02', '03', '04', '05', '06']
// "Survival expert": the three defenses (ids from defenses.js).
export const DEFENSE_IDS = ['mask', 'flashlight', 'musicBox']

/**
 * Did this game result count as a win for the "arcade" star?
 * Party Run: level 1 finished · Door Duty: 6 AM · Whack-a-Bot: the round ended
 * with a life left · Custom Night: at least Night 1 survived.
 */
export function isArcadeWin(game, result) {
  if (game === 'partyrun') return result.levelsDone >= 1
  if (game === 'doors') return result.won
  if (game === 'whack') return result.lives > 0
  if (game === 'custom') return result.nights >= 1
  return false
}
