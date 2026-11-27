// Loading state for detail pages: the same two-column layout as the real page
// (image box + text lines), pulsing. Used by all detail pages.

/**
 * @param {{ aspect?: 'square' | 'video' | 'cover' }} props
 */
function DetailSkeleton({ aspect = 'square' }) {
  const aspectClass = { square: 'aspect-square sm:aspect-[4/3]', video: 'aspect-video', cover: 'aspect-[2/3]' }[aspect]

  return (
    <div>
      <p role="status" className="sr-only">
        Loading…
      </p>
      <p aria-hidden="true" className="mb-4 flex items-center gap-2 font-display text-lg leading-none text-monitor">
        <span className="inline-block size-2.5 animate-blink rounded-full bg-monitor" />
        Loading camera feed…
      </p>
      <div aria-hidden="true" className="grid gap-8 md:grid-cols-2">
        <div className={`border-2 border-stage-700 bg-stage-800 motion-safe:animate-pulse ${aspectClass}`} />
        <div className="space-y-4">
          <div className="h-12 w-3/4 rounded bg-stage-700 motion-safe:animate-pulse" />
          {Array.from({ length: 6 }, (_, index) => (
            // Index keys are fine: this list never changes.
            <div key={index} className="h-5 rounded bg-stage-800 motion-safe:animate-pulse" style={{ width: `${90 - index * 8}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default DetailSkeleton
