// Top navigation in the style of the FNaF camera system:
// logo, a row of camera buttons (md and up), the night clock, and a MAP panel
// with the full CameraMap (the "MAP" toggle on desktop, the menu button on phones).
// All camera data comes from cameras.js.
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CAMERAS, MAP_LINES, MAP_OFFICE, MAP_ROOMS, getCameraForPath } from '../../utils/cameras.js'
import { useFavorites } from '../../context/FavoritesContext.jsx'
import { useCameraMap } from '../../context/CameraMapContext.jsx'
import { useGuard } from '../../context/GuardContext.jsx'
import { useSound } from '../../context/SoundContext.jsx'
import { getFirstName } from '../../utils/guardName.js'
import CameraButton from '../common/CameraButton.jsx'
import CameraMap from '../common/CameraMap.jsx'
import NightClock from './NightClock.jsx'

const MAP_PANEL_ID = 'camera-map-panel'

/** Small monitor icon for the MAP toggle. */
function MonitorIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="4" width="18" height="12" rx="1" />
      <path strokeLinecap="round" d="M8 20h8M12 16v4" />
    </svg>
  )
}

/** Hamburger / close icon for the phone menu button. */
function MenuIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {open ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  )
}

/** Speaker icon, crossed out when the sound is off. */
function SpeakerIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinejoin="round" d="M4 9h4l5-4v14l-5-4H4z" />
      {on ? <path strokeLinecap="round" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path strokeLinecap="round" d="M17 9l5 6M22 9l-5 6" />}
    </svg>
  )
}

/** Site-wide sound on/off (phone ring, music box). Saved in the browser. */
function SoundButton() {
  const { soundOn, toggleSound } = useSound()
  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={soundOn}
      aria-label="Sound on/off"
      title={soundOn ? 'Sound is on' : 'Sound is off'}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded border focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none ${
        soundOn ? 'border-stage-600 text-monitor hover:bg-stage-800' : 'border-stage-700 text-stone-500 hover:bg-stage-800'
      }`}
    >
      <SpeakerIcon on={soundOn} />
    </button>
  )
}

/** "Guard: Mike" once the night shift contract is signed (hidden on very small screens). */
function GuardBadge() {
  const { guard } = useGuard()
  if (!guard) return null
  return (
    <span className="hidden max-w-32 truncate font-display text-lg leading-none text-stone-300 min-[420px]:inline">
      Guard: <span className="text-spotlight">{getFirstName(guard.name)}</span>
    </span>
  )
}

function Navbar() {
  // Shared with the office's CRT monitor, which opens this same panel.
  const { open: mapOpen, closeMap, toggleMap } = useCameraMap()
  const { count } = useFavorites()
  const { pathname } = useLocation()
  const headerRef = useRef(null)

  // "??" (404 page) matches no camera, so no button is active there.
  const activeId = getCameraForPath(pathname).id

  // Camera data in the shape CameraMap expects; favorites get their badge.
  const mapCameras = CAMERAS.map((camera) => ({
    ...camera,
    to: camera.path,
    badge: camera.path === '/favorites' ? count : 0,
  }))

  // Close the map on navigation (also covers the back button).
  useEffect(() => {
    closeMap()
  }, [pathname, closeMap])

  // While open: Escape and clicks outside the header close the map.
  useEffect(() => {
    if (!mapOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') closeMap()
    }
    function handlePointerDown(event) {
      // The panel is inside the header, so clicks on the map itself don't count.
      if (headerRef.current && !headerRef.current.contains(event.target)) closeMap()
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [mapOpen, closeMap])

  return (
    <header ref={headerRef} className="sticky top-0 z-50 border-b border-stage-700 bg-stage-950/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Logo */}
        <Link
          to="/"
          // aria-label keeps the link's name even when the text below is hidden.
          aria-label="Fazbear Archive, home"
          className="flex min-h-11 min-w-11 shrink-0 items-center gap-2 rounded focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none"
        >
          <img src="/logo.svg" alt="" width="36" height="36" className="size-9" />
          {/* Text hidden on the narrowest phones (room for the sound and menu buttons)
              and on medium screens, where the camera row needs the room */}
          <span className="hidden font-display text-2xl leading-none text-spotlight min-[400px]:inline sm:text-3xl md:hidden lg:inline">
            Fazbear Archive
          </span>
        </Link>

        {/* Desktop: a row of camera buttons with their page names */}
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-start gap-2 lg:gap-3">
            {CAMERAS.map((camera) => (
              <li key={camera.id}>
                <CameraButton
                  to={camera.path}
                  id={camera.id}
                  label={camera.label}
                  active={camera.id === activeId}
                  badge={camera.path === '/favorites' ? count : 0}
                  showCaption
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <GuardBadge />
          <NightClock />
          <SoundButton />

          {/* Desktop: MAP toggle, like flipping up the monitor */}
          <button
            type="button"
            onClick={toggleMap}
            aria-expanded={mapOpen}
            aria-controls={MAP_PANEL_ID}
            className={`hidden items-center gap-1.5 border-2 px-2 py-1 font-display pointer-coarse:min-h-11 text-lg leading-none transition-colors focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none md:inline-flex ${
              mapOpen ? 'border-monitor bg-monitor text-stage-950' : 'border-stone-300 text-stone-100 hover:border-monitor'
            }`}
          >
            <MonitorIcon />
            MAP
          </button>

          {/* Phones: menu button opens the same map panel */}
          <button
            type="button"
            onClick={toggleMap}
            aria-label={mapOpen ? 'Close camera map' : 'Open camera map'}
            aria-expanded={mapOpen}
            aria-controls={MAP_PANEL_ID}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded border border-stage-600 text-stone-200 hover:bg-stage-800 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none md:hidden"
          >
            <MenuIcon open={mapOpen} />
          </button>
        </div>
      </div>

      {/* Map panel: absolute under the bar, so opening it never shifts the page.
          It scrolls itself if the screen is short. */}
      {mapOpen && (
        <div
          id={MAP_PANEL_ID}
          className="absolute inset-x-0 top-full max-h-[calc(var(--app-h)-4rem)] overflow-y-auto border-b border-stage-700 bg-stage-950/95 backdrop-blur-md motion-safe:animate-monitor-up"
        >
          <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
            <CameraMap
              cameras={mapCameras}
              activeId={activeId}
              rooms={MAP_ROOMS}
              lines={MAP_LINES}
              office={MAP_OFFICE}
              onNavigate={closeMap}
              size="full"
            />

            {/* Phones: the same links as a plain list, so navigation never depends on the map graphic */}
            <nav aria-label="Camera list" className="mt-3 md:hidden">
              <ul className="grid grid-cols-2 gap-2">
                {CAMERAS.map((camera) => {
                  const active = camera.id === activeId
                  const badge = camera.path === '/favorites' ? count : 0
                  return (
                    <li key={camera.id}>
                      <Link
                        to={camera.path}
                        onClick={closeMap}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-11 items-center gap-2 border px-3 text-sm focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none ${
                          active ? 'border-monitor text-monitor' : 'border-stage-600 text-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <span className="font-display text-base text-stone-400">CAM {camera.id}</span>
                        {camera.label}
                        {badge > 0 && (
                          <span className="ml-auto rounded-full bg-alarm px-1.5 text-xs font-bold leading-5 text-white">
                            {badge}
                            <span className="sr-only"> saved</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
