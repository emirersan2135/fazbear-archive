// An API character image drawn into a tiny canvas and scaled up with
// image-rendering: pixelated, so it really looks 8-bit (CSS alone cannot
// downscale an <img>). Tries the same URLs as ApiImage; draws nothing if all fail.
import { useEffect, useRef } from 'react'
import { getImageUrls } from '../../services/api.js'

/**
 * @param {{
 *   path: string,          // the API img field
 *   width?: number,        // canvas pixels across (smaller = blockier)
 *   className?: string,    // size + CSS filters, e.g. "size-full brightness-0"
 *   label?: string,        // accessible name; omit for decorative images
 * }} props
 */
function PixelatedImage({ path, width = 32, className = '', label }) {
  const canvasRef = useRef(null)
  const height = Math.round((width * 4) / 3) // the API portraits are 3:4

  useEffect(() => {
    const urls = getImageUrls(path)
    let index = 0
    let cancelled = false
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      const canvas = canvasRef.current
      if (cancelled || !canvas) return
      const context = canvas.getContext('2d')
      if (!context) return
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
    }
    // Next URL on error; after the last one the canvas simply stays empty.
    image.onerror = () => {
      index += 1
      if (!cancelled && index < urls.length) image.src = urls[index]
    }
    if (urls.length > 0) image.src = urls[0]
    return () => {
      cancelled = true
    }
  }, [path])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`[image-rendering:pixelated] ${className}`}
    />
  )
}

export default PixelatedImage
