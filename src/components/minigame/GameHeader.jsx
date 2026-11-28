// The top bar of a game: score, lives, timer, night... as 8-bit labels.

/**
 * @param {{ items: Array<{ label: string, value: import('react').ReactNode }> }} props
 */
function GameHeader({ items }) {
  return (
    <dl className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-pixel text-[10px] leading-none sm:text-xs">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <dt className="text-stone-500">{item.label}</dt>
          <dd className="text-stone-100">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Hearts for the lives ("♥♥♡"), with a text alternative. */
export function Lives({ lives, max = 3 }) {
  return (
    <>
      <span aria-hidden="true" className="text-alarm">
        {'♥'.repeat(Math.max(0, lives))}
        <span className="text-stage-600">{'♥'.repeat(Math.max(0, max - lives))}</span>
      </span>
      <span className="sr-only">
        {lives} of {max} lives
      </span>
    </>
  )
}

export default GameHeader
