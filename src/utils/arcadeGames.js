// The four arcade cabinets on the Minigame page (single source of truth).
// `id` is also the ?game= value and part of the best-score key.
// `attract` is the Main Cast character shown on the cabinet's screen (its API image).
// The color classes are written out in full so Tailwind can find them.
export const ARCADE_GAMES = [
  {
    id: 'dark',
    title: "WHO'S IN THE DARK?",
    name: "Who's in the Dark?",
    attract: 'Golden Freddy',
    color: {
      stripe: 'bg-violet-500',
      marquee: 'bg-violet-700',
      glow: 'group-hover:shadow-[0_0_2.5cqw_rgb(167_139_250)] group-focus-visible:shadow-[0_0_2.5cqw_rgb(167_139_250)]',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(167_139_250/0.28),transparent_70%)]',
    },
    available: true,
  },
  {
    id: 'doors',
    title: 'DOOR DUTY',
    name: 'Door Duty',
    attract: 'Chica',
    color: {
      stripe: 'bg-red-500',
      marquee: 'bg-red-800',
      glow: 'group-hover:shadow-[0_0_2.5cqw_rgb(248_113_113)] group-focus-visible:shadow-[0_0_2.5cqw_rgb(248_113_113)]',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(248_113_113/0.25),transparent_70%)]',
    },
    available: true,
  },
  {
    id: 'whack',
    title: 'WHACK-A-BOT',
    name: 'Whack-a-Bot',
    attract: 'Toy Bonnie',
    color: {
      stripe: 'bg-sky-500',
      marquee: 'bg-sky-800',
      glow: '',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(56_189_248/0.2),transparent_70%)]',
    },
    available: false,
  },
  {
    id: 'custom',
    title: 'CUSTOM NIGHT',
    name: 'Custom Night',
    attract: 'Puppet',
    color: {
      stripe: 'bg-emerald-500',
      marquee: 'bg-emerald-800',
      glow: '',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(52_211_153/0.2),transparent_70%)]',
    },
    available: false,
  },
]

/** The game for a ?game= value, or null (unknown or not playable yet). */
export function findPlayableGame(id) {
  return ARCADE_GAMES.find((game) => game.id === id && game.available) ?? null
}

/** "000120" style score for the 8-bit screens. */
export const formatScore = (score) => String(Math.max(0, Math.floor(score))).padStart(6, '0')
