// A clickable object in the office (newspaper, phone, monitor, an animatronic...):
// a real button placed by percentages inside the scene. A thin light outline
// shows that it can be clicked; on hover/focus the outline gets brighter and a
// small pixel label appears. It sits above the darkness layers of the scene
// (z-35), so objects keep their own colors in the dark room.

// Objects only: the animatronics never change size and get no rectangle around them
// (AnimatronicBust lights them and draws an oval focus marker instead).
const OUTLINE =
  'outline-1 outline-stone-300/30 hover:outline-stone-50/90 hover:brightness-125 focus-visible:outline-stone-50 focus-visible:ring-4 focus-visible:ring-monitor motion-safe:hover:scale-105'

/**
 * @param {{
 *   label: string,          // pixel label text, e.g. "Newspaper"
 *   ariaLabel: string,      // what the button does, e.g. "Read the newspaper clipping"
 *   onClick: () => void,
 *   box: { x: number, y: number, w: number, h?: number }, // percent of the parent
 *   rotate?: string,        // Tailwind rotate class, e.g. "-rotate-3"
 *   tooltipBelow?: boolean,
 *   layer?: string,         // z-index classes; Freddy and Bonnie stand lower, behind the desk
 *   outlined?: boolean,     // false for the animatronics (AnimatronicBust lights them instead)
 *   inactive?: boolean,     // e.g. the animatronic has left: no click, skipped by Tab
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
  layer = 'z-35 hover:z-38 focus-visible:z-38',
  outlined = true,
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
      className={`group absolute ${layer} ${rotate} ${outlined ? OUTLINE : 'focus-visible:outline-none'} cursor-pointer rounded-sm transition-[filter,transform,outline-color] ${
        inactive ? 'pointer-events-none' : ''
      }`}
    >
      <span className="block size-full">{children}</span>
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
