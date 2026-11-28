// The three levels of Party Run as data: a 24 x 14 tile map (one string per
// row, one character per tile), the room labels, the patrols and the numbers
// that make each level harder. The pizzeria is built from the rooms of the
// site's camera map: Show Stage, Dining Area, Pirate Cove, West/East Hall,
// Kitchen and two Party Rooms.
//
// Legend:
//   #  wall               .  dining area floor (checkered)
//   ,  hall floor (dark)  :  show stage floor
//   ~  pirate cove        _  kitchen floor
//   ;  party room floor   D  door (walkable)
//   K  kitchen counter with cake (walk onto it to pick up a cake)
//   T  party table (not walkable; stand next to it to deliver)
//   S  Freddy's start (on the show stage)
//
// Patrols walk in a loop through their waypoints (straight lines between them;
// two waypoints = back and forth). Speeds are in tiles per second.

export const MAP_WIDTH = 24
export const MAP_HEIGHT = 14

// Room labels, centered on tile coordinates (like the camera map labels).
const LABELS = [
  { text: 'PIRATE COVE', x: 2.5, y: 2.5 },
  { text: 'SHOW STAGE', x: 11, y: 2.5 },
  { text: 'KITCHEN', x: 20.5, y: 2.8 },
  { text: 'DINING AREA', x: 11, y: 7.5 },
  { text: 'W. HALL', x: 2.5, y: 8 },
  { text: 'E. HALL', x: 20.5, y: 8 },
  { text: 'PARTY ROOM', x: 7.5, y: 11.5 },
  { text: 'PARTY ROOM', x: 14, y: 11.5 },
]

// Patrol routes (API names of the animatronics).
const DINING_ROUND = [
  [6, 4],
  [15, 4],
  [15, 7],
  [6, 7],
]
const WEST_HALL = [
  [2, 5],
  [2, 12],
]
const EAST_HALL = [
  [20, 5],
  [20, 12],
]
const COVE_TO_WEST_HALL = [
  [2, 1],
  [2, 12],
]

export const PARTY_RUN_LEVELS = [
  {
    // Level 1: 3 tables, 1 patrol
    rows: [
      '########################',
      '#~~~#:::::S::::::#__KK_#',
      '#~~~#::::::::::::#_____#',
      '#~~~D............D_____#',
      '##D##............###D###',
      '#,,,#.....T......#,,,,,#',
      '#,,,D............D,,,,,#',
      '#,,,#............#,,,,,#',
      '#,,,##D#######D###,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '#,,,D;;T;;#;;T;;;D,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '########################',
    ],
    labels: LABELS,
    patrols: [{ name: 'Chica', waypoints: DINING_ROUND, speed: 2 }],
    goal: 5, // deliveries
    timeLimitMs: 90_000,
    patienceMs: 28_000,
    newTableEveryMs: 8_000,
  },
  {
    // Level 2: 4 tables, 2 patrols
    rows: [
      '########################',
      '#~~~#:::::S::::::#__KK_#',
      '#~~~#::::::::::::#_____#',
      '#~~~D............D_____#',
      '##D##............###D###',
      '#,,,#.....T......#,,,,,#',
      '#,,,D............D,,,,,#',
      '#,,,#............#,,,,,#',
      '#,,,##D#######D###,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '#,,,D;;T;;#;;T;;;D,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '#,,,#;;;;;#;;;;T;#,,,,,#',
      '########################',
    ],
    labels: LABELS,
    patrols: [
      { name: 'Chica', waypoints: DINING_ROUND, speed: 2.6 },
      { name: 'Bonnie', waypoints: WEST_HALL, speed: 2.6 },
    ],
    goal: 7,
    timeLimitMs: 90_000,
    patienceMs: 20_000,
    newTableEveryMs: 6_000,
  },
  {
    // Level 3: 5 tables, 3 patrols; Foxy leaves Pirate Cove and sprints down the West Hall now and then
    rows: [
      '########################',
      '#~~~#:::::S::::::#__KK_#',
      '#~~~#::::::::::::#_____#',
      '#~~~D............D_____#',
      '##D##............###D###',
      '#,,,#.....T......#,,,,,#',
      '#,,,D............D,,,,,#',
      '#,,,#............#,,,,,#',
      '#,,,##D#######D###,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '#,,,D;;T;;#;;T;;;D,,,,,#',
      '#,,,#;;;;;#;;;;;;#,,,,,#',
      '#,,,#;T;;;#;;;;T;#,,,,,#',
      '########################',
    ],
    labels: LABELS,
    patrols: [
      { name: 'Chica', waypoints: DINING_ROUND, speed: 3 },
      { name: 'Bonnie', waypoints: EAST_HALL, speed: 2.8 },
      { name: 'Foxy', waypoints: COVE_TO_WEST_HALL, speed: 2.4, sprint: { everyMs: 8_000, forMs: 1_600, speed: 8 } },
    ],
    goal: 9,
    timeLimitMs: 95_000,
    patienceMs: 18_000,
    newTableEveryMs: 5_000,
  },
]
