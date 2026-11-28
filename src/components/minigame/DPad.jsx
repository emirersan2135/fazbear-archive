// On-screen D-pad for touch screens (shown with pointer: coarse). Each arrow
// supports press-and-hold: pointer down = start walking, up/cancel = stop.
import { BUTTON_PIXEL } from '../common/buttonStyles.js'

const ARROWS = [
  { direction: 'up', label: 'Move up', symbol: '▲', cell: 'col-start-2 row-start-1' },
  { direction: 'left', label: 'Move left', symbol: '◀', cell: 'col-start-1 row-start-2' },
  { direction: 'right', label: 'Move right', symbol: '▶', cell: 'col-start-3 row-start-2' },
  { direction: 'down', label: 'Move down', symbol: '▼', cell: 'col-start-2 row-start-3' },
]

/**
 * @param {{ onPress: (direction: string) => void, onRelease: (direction: string) => void }} props
 */
function DPad({ onPress, onRelease }) {
  return (
    <div className="hidden shrink-0 grid-cols-3 grid-rows-3 gap-1 pointer-coarse:grid" role="group" aria-label="Movement controls">
      {ARROWS.map((arrow) => (
        <button
          key={arrow.direction}
          type="button"
          aria-label={arrow.label}
          // touch-none: no scrolling or zooming while the finger is on the pad.
          className={`${BUTTON_PIXEL} size-14 touch-none select-none [-webkit-touch-callout:none] ${arrow.cell}`}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture?.(event.pointerId)
            onPress(arrow.direction)
          }}
          onPointerUp={() => onRelease(arrow.direction)}
          onPointerCancel={() => onRelease(arrow.direction)}
          onLostPointerCapture={() => onRelease(arrow.direction)}
          onContextMenu={(event) => event.preventDefault()}
        >
          <span aria-hidden="true">{arrow.symbol}</span>
        </button>
      ))}
    </div>
  )
}

export default DPad
