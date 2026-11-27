// A clickable object in the office (newspaper, phone, monitor, an animatronic...):
// a real button placed by percentages inside the scene, with a slowly pulsing
// glow outline (so visitors see what can be clicked), a stronger glow and a
// small pixel label on hover/focus.
//
// It sits above the darkness layers of the scene (z-35); its content gets the
// same dull, faded look as the room through a CSS filter instead.

// Dull, slightly yellowed colors, like everything else in the old office.
const GRIME_FILTER = 'sepia-30 saturate-60 brightness-80'
const GLOW_COLORS = { monitor: '', spotlight: '[--glow-color:#f6b93b]' }

/**
 * @param {{
 *   label: string,          // pixel label text, e.g. "Newspaper"
 *   ariaLabel: string,      // what the button does, e.g. "Read the newspaper clipping"
 *   onClick: () => void,
 *   box: { x: number, y: number, w: number, h?: number }, // percent of the parent
 *   rotate?: string,        // Tailwind rotate class, e.g. "-rotate-3"
 *   tooltipBelow?: boolean,
 *   glow?: 'monitor' | 'spotlight',
 *   inactive?: boolean,     // e.g. the animatronic has left: no glow, no click, skipped by Tab
 *   children: import('react').ReactNode,
 * }} props
 */
function OfficeObject({
  label,
  ariaLabel,
  onClick,
  box,
  rotate = '',
  tooltipBelow = false,
  glow = 'monitor',
  inactive = false,
  children,
}) {
  return (
    <button
      type="button"
      onClick={inactive ? undefined : onClick}
      aria-label={ariaLabel}
      // Not `disabled`: a disabled button would lose keyboard focus right after the click.
      aria-disabled={inactive || undefined}
      tabIndex={inactive ? -1 : 0}
      // Inline style only for the data-driven position and size.
      style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: box.h ? `${box.h}%` : undefined }}
      className={`group absolute z-35 ${rotate} ${GLOW_COLORS[glow]} rounded-sm transition-transform hover:z-38 focus-visible:z-38 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-monitor ${
        inactive ? 'pointer-events-none' : 'clickable-glow motion-safe:hover:scale-105'
      }`}
    >
      <span className={`block size-full ${GRIME_FILTER} group-hover:brightness-110 group-focus-visible:brightness-110`}>
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 border-2 border-stone-100 bg-black px-[0.6cqw] py-[0.4cqw] font-pixel text-[0.85cqw] leading-none whitespace-nowrap text-stone-100 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${
          tooltipBelow ? 'top-full mt-[0.5cqw]' : 'bottom-full mb-[0.5cqw]'
        }`}
      >
        {label}
      </span>
    </button>
  )
}

export default OfficeObject
