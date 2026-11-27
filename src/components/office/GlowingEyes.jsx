// Two small glowing eyes drawn over a portrait in the dark. Positions come
// from EYES in officeState.js (measured on the API images).

/**
 * @param {{ eyes: Array<[number, number]>, visible: boolean }} props
 */
function GlowingEyes({ eyes, visible }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {eyes.map(([x, y]) => (
        <span
          key={`${x}-${y}`}
          className="absolute size-[7%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#fef3c7_35%,rgb(255_255_255/0)_70%)] shadow-[0_0_10px_4px_rgb(255_255_255/0.45)]"
          // Inline style only for the measured eye position.
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      ))}
    </span>
  )
}

export default GlowingEyes
