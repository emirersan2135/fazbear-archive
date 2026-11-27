// Image from the FNaF API with fallbacks: tries every URL from getImageUrls in
// order, shows a skeleton while loading and a "NO SIGNAL" screen if all fail.
// Used by every card and detail page.
import { useState } from 'react'
import { getImageUrls } from '../../services/api.js'

const ASPECT_CLASSES = {
  square: 'aspect-square',
  portrait: 'aspect-[3/4]',
  cover: 'aspect-[2/3]',
  video: 'aspect-video',
  none: '',
}

/**
 * @param {{
 *   path: string,            // relative img path from the API, e.g. "images/chars/classic/freddy.png"
 *   alt: string,
 *   className?: string,      // classes for the outer box
 *   imgClassName?: string,   // extra classes for the <img> (e.g. hover zoom)
 *   aspect?: 'square' | 'portrait' | 'cover' | 'video' | 'none',
 *   fit?: 'contain' | 'cover',
 *   withScanlines?: boolean,
 *   priority?: boolean,      // true = load right away (e.g. the main image of a detail page)
 * }} props
 */
function ApiImage({
  path,
  alt,
  className = '',
  imgClassName = '',
  aspect = 'square',
  fit = 'contain',
  withScanlines = false,
  priority = false,
}) {
  // The state remembers which path it belongs to. When the path prop changes,
  // the old state is ignored and we start again at the first URL (no effect needed).
  const [state, setState] = useState({ path, urlIndex: 0, loaded: false })
  const current = state.path === path ? state : { path, urlIndex: 0, loaded: false }

  const urls = getImageUrls(path)
  const src = urls[current.urlIndex]
  const failed = !src // empty path, or every URL failed

  function handleError() {
    // This URL failed: move on to the next one.
    setState({ path, urlIndex: current.urlIndex + 1, loaded: false })
  }

  function handleLoad() {
    setState({ path, urlIndex: current.urlIndex, loaded: true })
  }

  return (
    <div className={`relative overflow-hidden ${ASPECT_CLASSES[aspect] ?? ''} ${className}`}>
      {failed ? (
        // Styled placeholder instead of a broken-image icon.
        <div
          role="img"
          aria-label={alt ? `${alt} (image unavailable)` : 'Image unavailable'}
          className="tv-static absolute inset-0 grid place-items-center bg-stage-900"
        >
          <span className="font-display text-xl tracking-widest text-stone-400 sm:text-2xl">NO SIGNAL</span>
        </div>
      ) : (
        <>
          {/* Skeleton until the image has loaded */}
          {!current.loaded && (
            <div aria-hidden="true" className="absolute inset-0 bg-stage-800 motion-safe:animate-pulse" />
          )}
          <img
            // key: a new <img> element per URL, so the browser really retries.
            key={src}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'auto' : 'async'}
            onLoad={handleLoad}
            onError={handleError}
            // One transition for fade-in and for hover effects set via imgClassName.
            className={`absolute inset-0 size-full transition-[opacity,transform,filter] duration-300 ${
              fit === 'cover' ? 'object-cover' : 'object-contain'
            } ${current.loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
          />
        </>
      )}

      {withScanlines && <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />}
    </div>
  )
}

export default ApiImage
