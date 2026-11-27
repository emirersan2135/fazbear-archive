// Cobweb in a corner, drawn with a few SVG lines (purely decorative).

/**
 * @param {{ className?: string, flip?: boolean }} props
 *   className: position and size, e.g. "top-0 left-0 size-[38%]"
 */
function Cobweb({ className = '', flip = false }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`pointer-events-none absolute text-stone-400/40 ${flip ? '-scale-x-100' : ''} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
    >
      <path d="M0 0L40 4M0 0L30 22M0 0L6 40M0 0L20 34" />
      <path d="M8 1Q7 6 2 8M18 2Q16 12 4 18M28 3Q24 18 5 30" />
    </svg>
  )
}

export default Cobweb
