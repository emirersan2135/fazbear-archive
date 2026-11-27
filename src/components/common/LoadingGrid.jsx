// Loading state for lists: skeleton cards in the same grid as the real cards,
// a visible "Loading camera feed…" line and a screen-reader status.
// Used by AsyncContent (default loading fallback) and the list pages.
import CardGrid from '../cards/CardGrid.jsx'

const ASPECT_CLASSES = {
  square: 'aspect-square',
  cover: 'aspect-[2/3]',
  video: 'aspect-video',
}

/**
 * @param {{
 *   count?: number,
 *   aspect?: 'square' | 'cover' | 'video', // match the cards that will appear
 * }} props
 */
function LoadingGrid({ count = 8, aspect = 'square' }) {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading…
      </p>
      <p aria-hidden="true" className="mb-4 flex items-center gap-2 font-display text-lg leading-none text-monitor">
        <span className="inline-block size-2.5 animate-blink rounded-full bg-monitor" />
        Loading camera feed…
      </p>

      <CardGrid columns={aspect === 'video' ? 'feed' : 'default'}>
        {Array.from({ length: count }, (_, index) => (
          // Index keys are fine here: the skeleton list never reorders.
          <div key={index} aria-hidden="true" className="w-full overflow-hidden rounded border border-stage-700 bg-stage-900">
            <div className={`bg-stage-800 motion-safe:animate-pulse ${ASPECT_CLASSES[aspect] ?? ASPECT_CLASSES.square}`} />
            <div className="space-y-2 p-3">
              <div className="h-4 w-3/4 rounded bg-stage-700 motion-safe:animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-stage-800 motion-safe:animate-pulse" />
            </div>
          </div>
        ))}
      </CardGrid>
    </div>
  )
}

export default LoadingGrid
