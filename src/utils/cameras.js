// Camera configuration: the single source of truth for the site's main sections.
// The Navbar (camera row + map), Footer and the camera-switch transition all read
// from this file, so a section's number, label, path and map position are defined once.
//
// A note from me: in FNaF you spend almost the whole night looking at
// the security cameras of the pizzeria. I gave every section of the site its
// own camera number, so moving around the site feels like flipping through
// that monitor. The feed names are rooms of a pizzeria.

// mapPosition: where the camera button sits on the floor-plan map, in percent
// of the map box (x from the left, y from the top). It is the button's center.
export const CAMERAS = [
  // The home page is the security office, so CAM 01 sits right above the "YOU" box.
  { id: '01', path: '/', label: 'Home', feedName: 'OFFICE', mapPosition: { x: 50, y: 70 } },
  { id: '02', path: '/animatronics', label: 'Animatronics', feedName: 'PARTS & SERVICE', mapPosition: { x: 11, y: 28 } },
  { id: '03', path: '/locations', label: 'Locations', feedName: 'WEST HALL', mapPosition: { x: 33.5, y: 66 } },
  { id: '04', path: '/books', label: 'Books', feedName: 'SUPPLY CLOSET', mapPosition: { x: 11, y: 66 } },
  { id: '05', path: '/minigame', label: 'Minigame', feedName: 'PRIZE CORNER', mapPosition: { x: 89, y: 27 } },
  { id: '06', path: '/favorites', label: 'Favorites', feedName: 'EAST HALL', mapPosition: { x: 66.5, y: 66 } },
]

/*
 * Floor plan of the site's "pizzeria", loosely inspired by the FNaF 1 map:
 * a stage at the top, a big dining area, side rooms, two halls going down
 * to the office at the bottom. All numbers are percentages of the map box.
 */

// Rooms drawn as thin outlined rectangles. Rooms without a camera button get a
// `label` printed inside them, so no room on the map is an empty box.
export const MAP_ROOMS = [
  { name: 'Show Stage', label: 'SHOW STAGE', x: 34, y: 3, w: 32, h: 13 },
  { name: 'Dining Area', label: 'DINING AREA', x: 22, y: 20, w: 56, h: 34 },
  { name: 'Parts & Service', x: 3, y: 20, w: 16, h: 16 },
  { name: 'Prize Corner', x: 81, y: 20, w: 16, h: 14 },
  { name: 'Supply Closet', x: 3, y: 59, w: 16, h: 14 },
  { name: 'Kitchen', label: 'KITCHEN', x: 81, y: 59, w: 16, h: 14 },
  { name: 'West Hall', x: 29, y: 58, w: 9, h: 28 },
  { name: 'East Hall', x: 62, y: 58, w: 9, h: 28 },
  { name: 'Office', x: 41, y: 78, w: 18, h: 14 },
]

// Corridors / doorways connecting the rooms (x1,y1 -> x2,y2).
export const MAP_LINES = [
  { x1: 50, y1: 16, x2: 50, y2: 20 }, // stage -> dining area
  { x1: 19, y1: 28, x2: 22, y2: 28 }, // parts & service -> dining area
  { x1: 78, y1: 27, x2: 81, y2: 27 }, // dining area -> prize corner
  { x1: 33.5, y1: 54, x2: 33.5, y2: 58 }, // dining area -> west hall
  { x1: 66.5, y1: 54, x2: 66.5, y2: 58 }, // dining area -> east hall
  { x1: 19, y1: 66, x2: 29, y2: 66 }, // supply closet -> west hall
  { x1: 71, y1: 66, x2: 81, y2: 66 }, // east hall -> kitchen
  { x1: 38, y1: 85, x2: 41, y2: 85 }, // west hall -> office (left door)
  { x1: 59, y1: 85, x2: 62, y2: 85 }, // office (right door) -> east hall
]

// The player's office, marked "YOU" like in the game (bottom center).
// It links to "/" because the home page IS the office.
export const MAP_OFFICE = { x: 50, y: 85, label: 'YOU', to: '/' }

// Sections that have a camera but no button in the navbar (opened from links on
// other pages). Only used to label them in the camera transition and PageHeader.
export const EXTRA_CAMERAS = [
  { id: '07', path: '/timeline', label: 'Timeline', feedName: 'RECORDS ROOM' },
  { id: '08', path: '/compare', label: 'Compare', feedName: 'BACKSTAGE' },
]

// Shown for unknown paths (the 404 page).
export const SIGNAL_LOST_CAMERA = { id: '??', path: null, label: 'Signal lost', feedName: 'NO SIGNAL' }

/**
 * Finds the camera of the section a path belongs to.
 * "/animatronics/5" -> CAM 02, "/" -> CAM 01, "/nope" -> SIGNAL_LOST_CAMERA.
 *
 * @param {string} pathname e.g. location.pathname
 */
export function getCameraForPath(pathname) {
  // Ignore a trailing slash: "/books/" is the same section as "/books".
  const path = String(pathname ?? '/').replace(/(.)\/+$/, '$1') || '/'

  const camera = [...CAMERAS, ...EXTRA_CAMERAS].find((cam) =>
    cam.path === '/' ? path === '/' : path === cam.path || path.startsWith(`${cam.path}/`),
  )
  return camera ?? SIGNAL_LOST_CAMERA
}
