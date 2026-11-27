// Top navigation: logo, one link per camera (from cameras.js), favorites badge,
// the decorative night clock, and a dropdown menu on small screens.
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CAMERAS } from '../../utils/cameras.js'
import { useFavorites } from '../../context/FavoritesContext.jsx'
import NightClock from './NightClock.jsx'

const MOBILE_MENU_ID = 'mobile-nav'

/** Small "6" style counter shown on the Favorites link. Hidden when 0. */
function FavoritesBadge({ count }) {
  if (count <= 0) return null
  return (
    <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-alarm px-1.5 text-xs font-bold leading-5 text-white">
      {count}
      <span className="sr-only"> saved</span>
    </span>
  )
}

/**
 * One camera link. NavLink passes { isActive } so the active one can be styled,
 * and it sets aria-current="page" on it automatically.
 *
 * @param {{ camera: object, favoritesCount: number, onNavigate?: () => void, mobile?: boolean }} props
 */
function CameraLink({ camera, favoritesCount, onNavigate, mobile = false }) {
  return (
    <NavLink
      to={camera.path}
      // "end" on Home: otherwise "/" would count as active on every page.
      end={camera.path === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          'group flex rounded px-2 transition-colors focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none',
          mobile ? 'items-center gap-3 border-l-2 py-3' : 'flex-col items-start border-b-2 py-1.5',
          isActive
            ? 'border-monitor text-monitor [text-shadow:0_0_8px_rgb(91_240_138/0.5)]'
            : 'border-transparent text-stone-300 hover:text-stone-100',
        ].join(' ')
      }
    >
      <span className="font-display text-sm leading-none tracking-wider opacity-80">CAM {camera.id}</span>
      <span className="flex items-center text-sm font-medium">
        {camera.label}
        {camera.path === '/favorites' && <FavoritesBadge count={favoritesCount} />}
      </span>
    </NavLink>
  )
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count } = useFavorites()
  const { pathname } = useLocation()

  // Close the mobile menu whenever the page changes (also covers the back button).
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-stage-700 bg-stage-950/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Logo */}
        <Link
          to="/"
          // aria-label keeps the link's name even when the text below is hidden.
          aria-label="Fazbear Archive, home"
          className="flex shrink-0 items-center gap-2 rounded focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none"
        >
          <img src="/favicon.svg" alt="" width="36" height="36" className="size-9" />
          {/* Text hidden on medium screens only, where the six links need the room */}
          <span className="font-display text-2xl leading-none text-spotlight sm:text-3xl md:hidden lg:inline">
            Fazbear Archive
          </span>
        </Link>

        {/* Desktop links */}
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1 lg:gap-2">
            {CAMERAS.map((camera) => (
              <li key={camera.id}>
                <CameraLink camera={camera} favoritesCount={count} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <NightClock />

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls={MOBILE_MENU_ID}
            className="inline-flex size-10 items-center justify-center rounded border border-stage-600 text-stone-200 hover:bg-stage-800 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none md:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile dropdown panel (absolute, so opening it causes no layout shift) */}
        {menuOpen && (
          <nav
            id={MOBILE_MENU_ID}
            aria-label="Main"
            className="absolute inset-x-0 top-full animate-fade-in border-b border-stage-700 bg-stage-950/95 px-4 py-3 backdrop-blur-md md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {CAMERAS.map((camera) => (
                <li key={camera.id}>
                  <CameraLink camera={camera} favoritesCount={count} onNavigate={closeMenu} mobile />
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  )
}

export default Navbar
