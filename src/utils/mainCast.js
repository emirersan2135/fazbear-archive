// A note from me:
// Five Nights at Freddy's (2014, Scott Cawthon) is a survival horror game where
// you are a night guard at Freddy Fazbear's Pizza, trying to survive until 6 AM
// while the animatronics move around. The API knows 377 characters, but many of
// them are AR skins, prototypes and small minor sprites. I wanted a fan or a
// newcomer to open the site and see the characters they actually know, so I
// show only the 53 most recognizable ones, from the original four to Security Breach.
//
// "Main Cast" configuration. Curated by name. All displayed data still comes from the API.
//
// Why this list exists: the API has ~377 characters, including AR skins,
// prototypes, minor enemies, plushies and humans. Filtering by "type" alone is
// not clean (type "Classic" also contains AR skins, Springtrap's type is
// "Springlock"...). So the default Animatronics view shows the most iconic
// characters, picked by NAME from the live API response. This file holds
// names only: images, type, animal, year and colors are all read from the API.
//
// Names use the exact API spelling (checked against /characters on 27.11.2026):
//   - "RWQFSFASXC" is the API's (and the game files') name for Shadow Bonnie.
//   - "Phantom BB" is Phantom Balloon Boy.
//   - "Montegomery Gator" is spelled like this in the API.

export const MAIN_CAST_GROUPS = [
  {
    game: "Five Nights at Freddy's",
    names: ['Freddy Fazbear', 'Bonnie', 'Chica', 'Foxy', 'Golden Freddy'],
  },
  {
    game: "Five Nights at Freddy's 2",
    names: [
      'Toy Freddy',
      'Toy Bonnie',
      'Toy Chica',
      'Mangle',
      'Puppet',
      'Balloon Boy',
      'Withered Freddy',
      'Withered Bonnie',
      'Withered Chica',
      'Withered Foxy',
      'Shadow Freddy',
      'RWQFSFASXC',
    ],
  },
  {
    game: "Five Nights at Freddy's 3",
    names: [
      'Springtrap',
      'Phantom Freddy',
      'Phantom Chica',
      'Phantom Foxy',
      'Phantom Mangle',
      'Phantom BB',
      'Phantom Puppet',
    ],
  },
  {
    game: "Five Nights at Freddy's 4",
    names: [
      'Nightmare Freddy',
      'Nightmare Bonnie',
      'Nightmare Chica',
      'Nightmare Foxy',
      'Nightmare Fredbear',
      'Nightmare',
      'Plushtrap',
      'Fredbear',
      'Springbonnie',
    ],
  },
  {
    game: "Five Nights at Freddy's: Sister Location",
    names: [
      'Circus Baby',
      'Ballora',
      'Funtime Freddy',
      'Funtime Foxy',
      'Ennard',
      'Bidybab',
      'Minireena',
      'Lolbit',
    ],
  },
  {
    game: "Freddy Fazbear's Pizzeria Simulator",
    names: ['Scrap Baby', 'Molten Freddy', 'Lefty', 'Scraptrap'],
  },
  {
    game: "Five Nights at Freddy's: Security Breach",
    names: [
      'Glamrock Freddy',
      'Glamrock Chica',
      'Montegomery Gator',
      'Roxanne Wolf',
      'Vanny',
      'Sun',
      'Moon',
      'Burntrap',
    ],
  },
]

// Flat list in display order.
export const MAIN_CAST_NAMES = MAIN_CAST_GROUPS.flatMap((group) => group.names)

// Display aliases: API name -> the name visitors know. This only changes the
// title we SHOW; matching (pickMainCast) and all data still use the API.
// The API name stays visible as a small "a.k.a." line.
//
// A note from me: "RWQFSFASXC" is Shadow Bonnie's name in the game files, a
// random-looking string that fans love as a piece of lore. That's why I keep
// it visible as "a.k.a." instead of hiding it.
export const DISPLAY_NAMES = {
  RWQFSFASXC: 'Shadow Bonnie',
  'Phantom BB': 'Phantom Balloon Boy',
  'Montegomery Gator': 'Montgomery Gator', // typo in the API
}

/**
 * The name to show for a character (or a plain name string).
 * "RWQFSFASXC" -> "Shadow Bonnie", "Foxy" -> "Foxy".
 *
 * @param {{ name: string } | string} characterOrName
 */
export function getDisplayName(characterOrName) {
  const name = typeof characterOrName === 'string' ? characterOrName : characterOrName?.name
  return DISPLAY_NAMES[name] ?? name ?? ''
}

// Wiki page titles that differ from the display name (Fandom wiki, biography).
// Everyone else uses the display name; redirects on the wiki handle the rest.
const WIKI_TITLES = {
  Puppet: 'Marionette',
  'Phantom Puppet': 'Phantom Marionette',
  Springbonnie: 'Spring Bonnie',
}

/**
 * Title of the character's page on the FNaF Fandom wiki.
 *
 * @param {{ name: string } | string} characterOrName
 */
export function getWikiTitle(characterOrName) {
  const name = typeof characterOrName === 'string' ? characterOrName : characterOrName?.name
  return WIKI_TITLES[name] ?? getDisplayName(name)
}

// Game names in release order, e.g. for the "Game" filter.
export const MAIN_CAST_GAMES = MAIN_CAST_GROUPS.map((group) => group.game)

// "  Toy   FREDDY " -> "toy freddy": ignore case and extra spaces when matching.
function toMatchKey(name) {
  return String(name ?? '').toLowerCase().replace(/\s+/g, ' ').trim()
}

// name -> game, built once.
const GAME_BY_NAME = new Map(
  MAIN_CAST_GROUPS.flatMap((group) => group.names.map((name) => [toMatchKey(name), group.game])),
)

/**
 * The game a Main Cast character belongs to, e.g. "Five Nights at Freddy's 2".
 * Returns null for characters outside the Main Cast.
 *
 * @param {string} name
 */
export function getGameForCharacter(name) {
  return GAME_BY_NAME.get(toMatchKey(name)) ?? null
}

// Returns the API characters that are in the Main Cast, in MAIN_CAST_NAMES order.
// Names missing from the API are skipped silently.
export function pickMainCast(allCharacters = []) {
  const byName = new Map()
  for (const character of allCharacters) {
    const key = toMatchKey(character?.name)
    // Keep the first match if the API ever has duplicate names.
    if (key && !byName.has(key)) byName.set(key, character)
  }
  return MAIN_CAST_NAMES.map((name) => byName.get(toMatchKey(name))).filter(Boolean)
}
