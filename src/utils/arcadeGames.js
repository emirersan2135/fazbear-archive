// The four arcade cabinets on the Minigame page (single source of truth).
// `id` is also the ?game= value and part of the best-score key.
// `attract` is the Main Cast character shown on the cabinet's screen (its API image).
// The color classes are written out in full so Tailwind can find them.
// The first cabinet used to be a silhouette quiz ("Who's in the Dark?"); it was
// replaced by Party Run because some API images are opaque rectangles, so their
// silhouette became a plain black box.
export const ARCADE_GAMES = [
  {
    id: 'partyrun',
    title: 'PARTY RUN',
    name: 'Party Run',
    attract: 'Freddy Fazbear',
    color: {
      stripe: 'bg-amber-500',
      marquee: 'bg-amber-700',
      glow: 'group-hover:shadow-[0_0_2.5cqw_rgb(251_191_36)] group-focus-visible:shadow-[0_0_2.5cqw_rgb(251_191_36)]',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(251_191_36/0.25),transparent_70%)]',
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
      glow: 'group-hover:shadow-[0_0_2.5cqw_rgb(56_189_248)] group-focus-visible:shadow-[0_0_2.5cqw_rgb(56_189_248)]',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(56_189_248/0.2),transparent_70%)]',
    },
    available: true,
  },
  {
    id: 'custom',
    title: 'CUSTOM NIGHT',
    name: 'Custom Night',
    attract: 'Puppet',
    color: {
      stripe: 'bg-emerald-500',
      marquee: 'bg-emerald-800',
      glow: 'group-hover:shadow-[0_0_2.5cqw_rgb(52_211_153)] group-focus-visible:shadow-[0_0_2.5cqw_rgb(52_211_153)]',
      pool: 'bg-[radial-gradient(ellipse_at_center,rgb(52_211_153/0.2),transparent_70%)]',
    },
    available: true,
  },
]

/** The game for a ?game= value, or null (unknown or not playable yet). */
export function findPlayableGame(id) {
  return ARCADE_GAMES.find((game) => game.id === id && game.available) ?? null
}

/** "000120" style score for the 8-bit screens. */
export const formatScore = (score) => String(Math.max(0, Math.floor(score))).padStart(6, '0')
