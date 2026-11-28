// Small rounded label (type, animal, year...). With `to` it becomes a link,
// e.g. a type on a detail page that opens the filtered list.
import { Link } from 'react-router-dom'

const VARIANT_CLASSES = {
  default: 'border-stage-600 bg-stage-800 text-stone-300',
  monitor: 'border-monitor/40 bg-monitor/10 text-monitor',
  spotlight: 'border-spotlight/40 bg-spotlight/10 text-spotlight',
  alarm: 'border-alarm/40 bg-alarm/10 text-alarm',
}

/**
 * @param {{
 *   children: import('react').ReactNode,
 *   to?: string,
 *   variant?: 'default' | 'monitor' | 'spotlight' | 'alarm',
 * }} props
 */
function Tag({ children, to, variant = 'default' }) {
  const classes = `inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
    VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default
  }`

  if (to) {
    return (
      <Link
        to={to}
        className={`${classes} touch-target relative hover:brightness-125 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none`}
      >
        {children}
      </Link>
    )
  }
  return <span className={classes}>{children}</span>
}

export default Tag
