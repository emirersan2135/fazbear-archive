// Themed "not found" view: tv-static, "SIGNAL LOST" and links back.
// Used by the detail pages (unknown id) and by the 404 page (with a code and
// two buttons), so the look exists only once.
import { Link } from 'react-router-dom'
import { BUTTON_MONITOR, BUTTON_SPOTLIGHT } from './buttonStyles.js'

/**
 * @param {{
 *   title?: string,
 *   code?: string,        // small line above the title, e.g. "ERR 404"
 *   message?: string,
 *   actions?: Array<{ to: string, label: string }>,  // buttons; the first one is the main one
 *   backTo?: string,      // shortcut for one "◀ Back" action (detail pages)
 *   backLabel?: string,
 *   large?: boolean,      // taller version for the 404 page
 * }} props
 */
function SignalLost({
  title = 'Signal lost',
  code,
  message = 'This camera does not exist.',
  actions,
  backTo,
  backLabel,
  large = false,
}) {
  const links = actions ?? (backTo ? [{ to: backTo, label: `◀ ${backLabel ?? 'Back'}` }] : [])

  return (
    <section
      className={`tv-static relative mx-auto flex max-w-3xl flex-col items-center gap-4 overflow-hidden border-2 border-stage-600 bg-stage-950 px-6 text-center ${
        large ? 'py-24 sm:py-32' : 'py-16'
      }`}
    >
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
      {code && <p className="relative font-display text-3xl leading-none text-alarm sm:text-4xl">{code}</p>}
      <h1
        className={`relative animate-flicker font-display leading-none text-stone-100 ${
          large ? 'text-7xl sm:text-9xl' : 'text-6xl sm:text-7xl'
        }`}
      >
        {large ? title.toUpperCase() : title}
      </h1>
      <p className="relative text-lg text-stone-300">{message}</p>
      {links.length > 0 && (
        <div className="relative mt-2 flex flex-wrap justify-center gap-3">
          {links.map((link, index) => (
            <Link key={link.to} to={link.to} className={index === 0 ? BUTTON_MONITOR : BUTTON_SPOTLIGHT}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default SignalLost
