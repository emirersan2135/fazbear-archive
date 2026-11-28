// "Wind Up Music Box" control for the Puppet: press and hold (mouse, touch,
// Space or Enter) to fill the circle.
//
// A note from me: in FNaF 2 the music box control is a dark box full of grey
// static, a white circle on the left that shows how wound the box is, and a
// small framed "Wind Up Music Box / click & hold" label. You hold it down to
// keep the Puppet calm. I rebuilt it by hand with Tailwind and SVG (no
// screenshots), and here letting go never unwinds it: there is no way to lose.

const RADIUS = 10
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * @param {{
 *   progress: number,          // 0..1
 *   onHoldStart: () => void,
 *   onHoldEnd: () => void,
 *   disabled?: boolean,        // while the Puppet calms down
 * }} props
 */
function MusicBoxControl({ progress, onHoldStart, onHoldEnd, disabled = false }) {
  const percent = Math.round(progress * 100)
  // Screen readers hear the progress in steps of 20%, not every frame.
  const announced = Math.floor(percent / 20) * 20

  function handleKeyDown(event) {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault() // Space would scroll the page
    if (event.repeat) return // holding a key fires keydown again and again
    onHoldStart()
  }

  function handleKeyUp(event) {
    if (event.key === ' ' || event.key === 'Enter') onHoldEnd()
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Wind up the music box (press and hold)"
      aria-disabled={disabled}
      onPointerDown={(event) => {
        event.preventDefault() // no text selection / focus jump while holding
        event.currentTarget.focus()
        onHoldStart()
      }}
      onPointerUp={onHoldEnd}
      onPointerLeave={onHoldEnd}
      onPointerCancel={onHoldEnd}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={onHoldEnd}
      onContextMenu={(event) => event.preventDefault()} // no long-press menu on phones
      className={`relative inline-flex cursor-pointer touch-none items-center gap-4 overflow-hidden border-2 border-stage-600 bg-stage-950 px-4 py-3 select-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none ${
        disabled ? 'cursor-not-allowed opacity-60' : ''
      }`}
    >
      <div aria-hidden="true" className="tv-static pointer-events-none absolute inset-0 opacity-60" />

      {/* Pie-style progress: a thick stroke on a small circle fills it like a clock wipe */}
      <svg viewBox="0 0 48 48" aria-hidden="true" className="relative size-12 shrink-0 -rotate-90">
        <circle cx="24" cy="24" r="20" fill="#0f0d0b" stroke="#e7e5e4" strokeWidth="2" />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="#f5f5f4"
          strokeWidth={RADIUS * 2}
          strokeDasharray={`${progress * CIRCUMFERENCE} ${CIRCUMFERENCE}`}
        />
      </svg>

      <div aria-hidden="true" className="relative border border-stone-300 px-3 py-1 text-center font-display leading-none">
        <p className="text-2xl text-stone-100">Wind Up Music Box</p>
        <p className="mt-1 text-base text-stone-400">press &amp; hold</p>
      </div>

      <span className="sr-only" aria-live="polite">
        Music box {announced}% wound
      </span>
    </div>
  )
}

export default MusicBoxControl
