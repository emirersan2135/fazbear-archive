// Themed "not found" view for detail pages (unknown or invalid id).
// Used by the animatronic, location and book detail pages.
import { Link } from 'react-router-dom'

/**
 * @param {{
 *   message?: string,
 *   backTo: string,      // e.g. "/animatronics"
 *   backLabel: string,   // e.g. "Back to animatronics"
 * }} props
 */
function SignalLost({ message = 'This camera does not exist.', backTo, backLabel }) {
  return (
    <section className="tv-static relative mx-auto flex max-w-2xl flex-col items-center gap-4 overflow-hidden border-2 border-stage-600 bg-stage-950 px-6 py-16 text-center">
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
      <h1 className="relative animate-flicker font-display text-6xl leading-none text-stone-100 sm:text-7xl">
        Signal lost
      </h1>
      <p className="relative text-lg text-stone-300">{message}</p>
      <Link
        to={backTo}
        className="relative mt-2 inline-flex min-h-11 items-center rounded border-2 border-monitor px-5 font-display text-xl text-monitor hover:bg-monitor hover:text-stage-950 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
      >
        ◀ {backLabel}
      </Link>
    </section>
  )
}

export default SignalLost
