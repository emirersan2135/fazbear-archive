// Camera configuration: the single source of truth for the site's main sections.
// The Navbar, Footer and the camera-switch transition all read from this file,
// so a section's number, label and path are defined exactly once.
//
// A note from me (Emir): in FNaF you spend almost the whole night looking at
// the security cameras of the pizzeria. I gave every section of the site its
// own camera number, so moving around the site feels like flipping through
// that monitor. The feed names are rooms of a pizzeria.

export const CAMERAS = [
  { id: '01', path: '/', label: 'Home', feedName: 'SHOW STAGE' },
  { id: '02', path: '/animatronics', label: 'Animatronics', feedName: 'PARTS & SERVICE' },
  { id: '03', path: '/locations', label: 'Locations', feedName: 'WEST HALL' },
  { id: '04', path: '/books', label: 'Books', feedName: 'SUPPLY CLOSET' },
  { id: '05', path: '/minigame', label: 'Minigame', feedName: 'PRIZE CORNER' },
  { id: '06', path: '/favorites', label: 'Favorites', feedName: 'OFFICE' },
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

  const camera = CAMERAS.find((cam) =>
    cam.path === '/' ? path === '/' : path === cam.path || path.startsWith(`${cam.path}/`),
  )
  return camera ?? SIGNAL_LOST_CAMERA
}
