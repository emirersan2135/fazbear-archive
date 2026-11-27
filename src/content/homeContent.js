// Static texts of the home page, kept here so HomePage.jsx stays readable.
// The intro and the lore overview are written by the author. Everything
// dynamic (characters, counts, quotes, games) still comes from the API.

export const INTRO_HEADING = "Five Nights at Freddy's Wiki: Survive the Night, Uncover the Truth"

export const INTRO_BODY = [
  "Created by Scott Cawthon in 2014, Five Nights at Freddy's (FNaF) is an acclaimed indie survival horror franchise that revolutionized point-and-click horror. Set primarily within the haunted locations of Freddy Fazbear's Pizza, the core gameplay challenges players to survive a five-night shift from 12:00 AM to 6:00 AM by monitoring security cameras, managing scarce electrical power, and sealing steel doors against roaming animatronic mascots.",
  "Over the years, the franchise has evolved from claustrophobic security offices into free-roam horror experiences like Security Breach and immersive VR titles like Help Wanted. Beneath its signature jumpscares lies a sprawling, fragmented narrative hidden across cryptic minigames, phone calls, and blueprints, turning FNaF into one of gaming's most analyzed mystery universes.",
]

export const LORE_HEADING = 'The Tragedy of Fazbear Entertainment'
export const LORE_SUBHEADING = 'Lore Overview'

// Each paragraph is shown as a newspaper page with a short headline. `photo`
// lists the API characters (by API name) shown in the grayscale newspaper photo;
// they are all named in the paragraph itself.
export const LORE_CLIPPINGS = [
  {
    headline: "TRAGEDY AT FREDBEAR'S FAMILY DINER",
    photo: ['Fredbear', 'Springbonnie'],
    body: "The dark legacy of Fazbear Entertainment began in the early 1980s when co-founders Henry Emily and William Afton opened Fredbear's Family Diner, featuring hybrid “springlock” animatronics that could function both as wearable suits and autonomous robots. However, a series of personal tragedies, including the fatal Bite of '83 involving Afton's youngest son, shattered both families and drove William Afton down a path of obsession and murder.",
  },
  {
    headline: 'MISSING CHILDREN CASE REMAINS OPEN',
    photo: ['Freddy Fazbear', 'Bonnie', 'Chica', 'Foxy', 'Golden Freddy'],
    body: "Driven by grief and a twisted desire to achieve immortality through a supernatural substance known as Remnant, Afton murdered multiple children across various Fazbear locations, hiding their bodies inside the animatronic characters (Freddy, Bonnie, Chica, Foxy, and Golden Freddy). The victims' agonized souls possessed the endoskeletons, turning the mascots into vengeful entities that hunt night guards until dawn.",
  },
  {
    headline: 'LOCATION CLOSES AFTER MYSTERIOUS FIRE',
    photo: ['Springtrap'],
    body: "Decades of corporate cover-ups, infamous incidents like the Bite of '87, and Afton's own gruesome fate (being crushed inside a malfunctioning Spring Bonnie suit to become the undead Springtrap) only fueled the curse. Left to clean up his father's sins, William's surviving son, Michael Afton, works behind the scenes across multiple locations to free the trapped souls and finally burn the Fazbear legacy to the ground.",
  },
]

// "Wiki navigation" block after the lore section.
export const WIKI_NAVIGATION = [
  {
    title: 'Timeline',
    description: "From Fredbear's Family Diner (1983) to the Mega Pizzaplex",
    to: '/timeline',
  },
  {
    // Human characters: the site's animatronic pages don't cover them, so this
    // opens the lore (the first newspaper clipping) instead of any detail page.
    title: 'Key Characters',
    description: 'The Afton Family, Henry Emily & The Missing Children',
    action: 'lore',
  },
  {
    title: 'Animatronics',
    description: 'Classics, Toys, Funtimes & Glamrocks',
    to: '/animatronics',
    tags: [
      { label: 'Classic', to: '/animatronics?type=Classic' },
      { label: 'Toy', to: '/animatronics?type=Toy' },
      { label: 'Funtime', to: '/animatronics?type=Funtime' },
      { label: 'Glamrock', to: '/animatronics?type=Glamrock' },
    ],
  },
]

// Static facts for the "Series at a glance" infobox.
export const SERIES_FACTS = [
  { label: 'Creator', value: 'Scott Cawthon' },
  { label: 'First game', value: "Five Nights at Freddy's (August 8, 2014)" },
  { label: 'Genre', value: 'Survival horror' },
  { label: 'Later games', value: 'Developed with Steel Wool Studios' },
  { label: 'Film adaptation', value: "Five Nights at Freddy's (2023) and a sequel (2025)" },
]

export const HELP_WANTED = {
  title: 'HELP WANTED',
  employer: "Freddy Fazbear's Pizza",
  position: 'Night security guard',
  hours: '12 AM to 6 AM',
  duties: 'Monitor the cameras. Make sure nothing gets damaged or stolen.',
}
