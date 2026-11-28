// Breadcrumb ("CAM 02 · Animatronics / Foxy") and previous/next buttons at the
// top of a detail page. Used by the animatronic, location and book detail pages.
import { Link } from 'react-router-dom'

const STEP_LINK_CLASS =
  'inline-flex min-h-11 items-center gap-1 rounded border border-stage-600 px-3 font-display text-lg text-stone-200 hover:border-monitor hover:text-monitor focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none'

/**
 * @param {{
 *   sectionLabel: string,   // "CAM 02 · Animatronics"
 *   sectionTo: string,      // "/animatronics"
 *   currentLabel: string,   // "Foxy"
 *   previous?: { to: string, label: string } | null,  // hidden when missing
 *   next?: { to: string, label: string } | null,
 * }} props
 */
function DetailNav({ sectionLabel, sectionTo, currentLabel, previous, next }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 font-display text-lg leading-none">
          <li>
            <Link
              to={sectionTo}
              className="touch-target relative rounded text-monitor hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
            >
              {sectionLabel}
            </Link>
          </li>
          <li aria-hidden="true" className="text-stone-500">
            /
          </li>
          <li aria-current="page" className="min-w-0 truncate text-stone-300">
            {currentLabel}
          </li>
        </ol>
      </nav>

      {(previous || next) && (
        <div className="flex gap-2">
          {previous && (
            <Link to={previous.to} className={STEP_LINK_CLASS} aria-label={`Previous: ${previous.label}`}>
              ◀ Previous
            </Link>
          )}
          {next && (
            <Link to={next.to} className={STEP_LINK_CLASS} aria-label={`Next: ${next.label}`}>
              Next ▶
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

export default DetailNav
