// DOOR + LIGHT button plate next to a doorway, like in FNaF 1: a red button
// for the door and a white one for the light. Both are real toggle buttons
// with the same thin outline as every other clickable thing in the office.
// touch-target: a 44px hit area on touch screens without making the buttons bigger.

const ROUND =
  'touch-target relative grid size-[3.6cqw] min-h-8 min-w-8 place-items-center rounded-full border-[0.3cqw] border-black shadow-[inset_0_-0.4cqw_0_rgb(0_0_0/0.4),0_0.3cqw_0_rgb(0_0_0/0.6)] cursor-pointer outline-1 outline-stone-200/35 hover:outline-stone-50 focus-visible:ring-4 focus-visible:ring-monitor focus-visible:outline-stone-50'

/**
 * @param {{
 *   side: 'left' | 'right',
 *   doorClosed: boolean,
 *   lightOn: boolean,
 *   onToggleDoor: () => void,
 *   onToggleLight: () => void,
 *   doorButtonRef?: import('react').Ref<HTMLButtonElement>, // lets the hint chip focus the DOOR button
 *   hintKey?: number,       // > 0: show a short highlight; a new number restarts it
 * }} props
 */
function DoorPanel({ side, doorClosed, lightOn, onToggleDoor, onToggleLight, doorButtonRef, hintKey = 0 }) {
  const position = side === 'left' ? 'left-[17.8%]' : 'right-[17.8%]'

  return (
    <div
      className={`absolute top-[34%] ${position} z-35 flex w-[4.6%] flex-col items-center gap-[1.2cqw] rounded-sm border-[0.25cqw] border-[#3a3029] bg-[#4b4f55] py-[1cqw] shadow-[0_0.4cqw_0.8cqw_rgb(0_0_0/0.7)]`}
    >
      {/* Highlight from the "Use the doors and lights" hint: a yellow frame that
          fades out (pure CSS; the key restarts the animation on every click) */}
      {hintKey > 0 && (
        <span
          key={hintKey}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[0.8cqw] animate-door-hint rounded border-[0.4cqw] border-spotlight shadow-[0_0_1.5cqw_rgb(246_185_59/0.8)]"
        />
      )}
      <button
        ref={doorButtonRef}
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
