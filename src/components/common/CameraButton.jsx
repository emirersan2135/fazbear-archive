// A link styled like a FNaF security-camera button: small dark box, light
// border, "CAM" over the number in pixel font. The selected one turns green.
// Used in the navbar row and on every CameraMap.
import { Link } from 'react-router-dom'

const BOX_SIZE_CLASSES = {
  // Navbar row: small enough for six in a row.
  compact: 'h-9 w-11 text-sm',
  // On the map: at least 44x44px so it is easy to tap on a phone.
  map: 'h-11 w-12 text-base sm:h-12 sm:w-14',
}

/**
 * @param {{
 *   to: string,              // where the camera leads
 *   id: string,              // camera number, e.g. "02"
 *   label: string,           // real page name (accessible name, optional caption)
 *   active?: boolean,        // the camera you are looking at right now
 *   badge?: number,          // small red counter (e.g. favorites), hidden when 0
 *   size?: 'compact' | 'map',
 *   showCaption?: boolean,   // print the label under the box (navbar row)
 *   onClick?: () => void,
 *   onHighlight?: () => void,      // mouse enter / focus (used by CameraMap)
 *   onHighlightEnd?: () => void,   // mouse leave / blur
 * }} props
 */
function CameraButton({
  to,
  id,
  label,
  active = false,
  badge = 0,
  size = 'compact',
  showCaption = false,
  onClick,
  onHighlight,
  onHighlightEnd,
}) {
  const badgeText = badge > 0 ? ` (${badge} saved)` : ''

  return (
    <Link
      to={to}
      onClick={onClick}
      onMouseEnter={onHighlight}
      onFocus={onHighlight}
      onMouseLeave={onHighlightEnd}
      onBlur={onHighlightEnd}
      aria-label={`CAM ${id} – ${label}${badgeText}`}
      aria-current={active ? 'page' : undefined}
      className="group flex flex-col items-center gap-1 rounded-sm focus-visible:ring-2 focus-visible:ring-monitor focus-visible:ring-offset-2 focus-visible:ring-offset-stage-950 focus-visible:outline-none"
    >
      {/* The camera box itself */}
      <span
        aria-hidden="true"
        className={[
          'relative flex shrink-0 flex-col items-center justify-center border-2 font-display uppercase leading-[0.85] transition-colors',
          BOX_SIZE_CLASSES[size] ?? BOX_SIZE_CLASSES.compact,
          active
            ? 'border-stone-100 bg-monitor text-stage-950 motion-safe:animate-cam-select'
            : 'border-stone-300 bg-stage-700 text-stone-100 group-hover:border-monitor group-focus-visible:border-monitor',
        ].join(' ')}
      >
        <span>CAM</span>
        <span>{id}</span>
        {badge > 0 && (
          <span className="absolute -top-2 -right-2 inline-flex min-w-5 items-center justify-center rounded-full bg-alarm px-1 font-sans text-[11px] leading-5 font-bold text-white">
            {badge}
          </span>
        )}
      </span>

      {showCaption && (
        <span
          aria-hidden="true"
          className={`text-[11px] leading-none font-medium whitespace-nowrap ${
            active ? 'text-monitor' : 'text-stone-400 group-hover:text-stone-200'
          }`}
        >
          {label}
        </span>
      )}
    </Link>
  )
}

export default CameraButton
