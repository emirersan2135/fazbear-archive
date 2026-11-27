// DOOR + LIGHT button plate next to a doorway, like in FNaF 1: a red button
// for the door and a white one for the light. Both are real toggle buttons.

const ROUND =
  'grid size-[3.6cqw] min-h-8 min-w-8 place-items-center rounded-full border-[0.3cqw] border-black shadow-[inset_0_-0.4cqw_0_rgb(0_0_0/0.4),0_0.3cqw_0_rgb(0_0_0/0.6)] focus-visible:ring-4 focus-visible:ring-monitor focus-visible:outline-none'

/**
 * @param {{
 *   side: 'left' | 'right',
 *   doorClosed: boolean,
 *   lightOn: boolean,
 *   onToggleDoor: () => void,
 *   onToggleLight: () => void,
 * }} props
 */
function DoorPanel({ side, doorClosed, lightOn, onToggleDoor, onToggleLight }) {
  const position = side === 'left' ? 'left-[17.8%]' : 'right-[17.8%]'

  return (
    <div
      className={`absolute top-[34%] ${position} z-20 flex w-[4.6%] flex-col items-center gap-[1.2cqw] rounded-sm border-[0.25cqw] border-[#3a3029] bg-[#4b4f55] py-[1cqw] shadow-[0_0.4cqw_0.8cqw_rgb(0_0_0/0.7)]`}
    >
      <button
        type="button"
        onClick={onToggleDoor}
        aria-pressed={doorClosed}
        aria-label={`${side} door (${doorClosed ? 'closed' : 'open'})`}
        className={`${ROUND} ${doorClosed ? 'bg-red-500 shadow-[0_0_1cqw_rgb(239_68_68/0.9)]' : 'bg-red-900'}`}
      >
        <span aria-hidden="true" className="font-pixel text-[0.6cqw] text-black/70">
          DOOR
        </span>
      </button>
      <button
        type="button"
        onClick={onToggleLight}
        aria-pressed={lightOn}
        aria-label={`${side} light (${lightOn ? 'on' : 'off'})`}
        className={`${ROUND} ${lightOn ? 'bg-stone-50 shadow-[0_0_1.2cqw_rgb(255_255_255/0.9)]' : 'bg-stone-400'}`}
      >
        <span aria-hidden="true" className="font-pixel text-[0.6cqw] text-black/70">
          LIGHT
        </span>
      </button>
    </div>
  )
}

export default DoorPanel
