// An 8-bit six-sided die: white square with black pips. While `rolling` it
// shows "?" and shakes (no shake with reduced motion).

// Which of the 9 cells (3 x 3) have a pip, for each value.
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

/** @param {{ value: number | null, rolling: boolean }} props */
function PixelDie({ value, rolling }) {
  return (
    <div
      className={`grid size-20 grid-cols-3 grid-rows-3 gap-1 border-4 border-stone-400 bg-stone-100 p-2 ${rolling ? 'motion-safe:animate-glitch' : ''}`}
      role="img"
      aria-label={rolling || !value ? 'Die rolling' : `Die shows ${value}`}
    >
      {rolling || !value ? (
        <span className="col-span-3 row-span-3 grid place-items-center font-pixel text-2xl text-black">?</span>
      ) : (
        Array.from({ length: 9 }, (_, cell) => (
          <span key={cell} className={PIPS[value].includes(cell) ? 'bg-black' : ''} />
        ))
      )}
    </div>
  )
}

export default PixelDie
