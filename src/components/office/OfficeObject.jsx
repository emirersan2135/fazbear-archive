// A clickable object in the office (newspaper, phone, monitor...): a real
// button placed by percentages inside the scene, with a hover/focus highlight
// and a small pixel tooltip label.

/**
 * @param {{
 *   label: string,          // tooltip text, e.g. "Newspaper"
 *   ariaLabel: string,      // what the button does, e.g. "Read the newspaper clipping"
 *   onClick: () => void,
 *   box: { x: number, y: number, w: number, h: number }, // percent of the scene
 *   rotate?: string,        // Tailwind rotate class, e.g. "-rotate-3"
 *   tooltipBelow?: boolean,
 *   children: import('react').ReactNode,
 * }} props
 */
function OfficeObject({ label, ariaLabel, onClick, box, rotate = '', tooltipBelow = false, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      // Inline style only for the data-driven position and size.
      style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
      className={`group absolute z-20 ${rotate} rounded-sm transition-[filter,transform] hover:brightness-125 focus-visible:ring-4 focus-visible:ring-monitor focus-visible:outline-none motion-safe:hover:scale-105`}
    >
      {children}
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
