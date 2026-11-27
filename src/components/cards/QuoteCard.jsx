// One API quote styled as a recorded voice message on a cassette.
// Used in "Recorded messages" on the animatronic detail page.

/**
 * @param {{ quote: { id: number, quote: string, said: string } }} props
 */
function QuoteCard({ quote }) {
  return (
    <figure className="flex h-full w-full flex-col gap-3 rounded border border-stage-600 bg-stage-900 p-4">
      {/* Tiny cassette: label strip with two reels */}
      <div aria-hidden="true" className="flex items-center gap-3 rounded-sm border border-stage-600 bg-stage-800 px-3 py-2">
        <span className="size-5 rounded-full border-2 border-stone-400 bg-stage-950 motion-safe:animate-spin [animation-duration:4s]" />
        <span className="flex-1 truncate font-display text-base leading-none text-stone-400">
          MSG #{String(quote.id).padStart(2, '0')}
        </span>
        <span className="size-5 rounded-full border-2 border-stone-400 bg-stage-950 motion-safe:animate-spin [animation-duration:4s]" />
      </div>
      <blockquote className="flex-1 whitespace-pre-line text-stone-200">“{quote.quote}”</blockquote>
      <figcaption className="font-display text-lg leading-none text-spotlight">— {quote.said}</figcaption>
    </figure>
  )
}

export default QuoteCard
