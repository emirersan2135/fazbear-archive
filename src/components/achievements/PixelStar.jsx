// An 8-bit star (inline SVG): bright spotlight yellow when unlocked, a dark
// outline when locked.

/** @param {{ unlocked: boolean, className?: string }} props */
function PixelStar({ unlocked, className = 'size-5' }) {
  return (
    <svg viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true" className={className}>
      <path
        d="M4 0h1v2h1v1h3v1h-1v1h-1v2h1v2h-1v-1h-1v-1h-1v1h-1v1h-1v-2h1v-2h-1v-1h-1v-1h3v-1h1z"
        fill={unlocked ? '#f6b93b' : 'none'}
        stroke={unlocked ? '#fde68a' : '#57534e'}
        strokeWidth="0.5"
      />
    </svg>
  )
}

/** A small 8-bit gift box (for prize toasts). */
export function PixelGift({ className = 'size-5' }) {
  return (
    <svg viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true" className={className}>
      <rect x="1" y="3" width="7" height="6" fill="#ef4444" />
      <rect x="0" y="2" width="9" height="2" fill="#f87171" />
      <rect x="4" y="2" width="1" height="7" fill="#facc15" />
      <rect x="2" y="0" width="2" height="2" fill="#facc15" />
      <rect x="5" y="0" width="2" height="2" fill="#facc15" />
    </svg>
  )
}

export default PixelStar
