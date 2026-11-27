// Small security monitor next to the intro text: it cycles through the four
// original animatronics every ~4 seconds with a moment of static in between.
// With reduced motion it simply shows the first one.
import { useEffect, useRef, useState } from 'react'
import ApiImage from '../common/ApiImage.jsx'
import { prefersReducedMotion } from '../../utils/motion.js'

const CYCLE_MS = 4000
const STATIC_MS = 350

/**
 * @param {{ characters: object[] }} props  The characters to show (any count).
 */
function IntroMonitor({ characters }) {
  const [index, setIndex] = useState(0)
  const [showStatic, setShowStatic] = useState(false)
  const staticTimeout = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion() || characters.length < 2) return undefined
    const intervalId = setInterval(() => {
      setShowStatic(true)
      // Switch the picture while the static hides it.
      staticTimeout.current = setTimeout(() => {
        setIndex((current) => (current + 1) % characters.length)
        setShowStatic(false)
      }, STATIC_MS)
    }, CYCLE_MS)
    return () => {
      clearInterval(intervalId)
      clearTimeout(staticTimeout.current)
    }
  }, [characters.length])

  const current = characters[index % Math.max(1, characters.length)]

  return (
    <figure className="relative aspect-[4/3] w-full overflow-hidden border-2 border-stage-600 bg-stage-950 shadow-[0_0_0_6px_#1a1613,0_0_0_8px_#3a3029]">
      {current && (
        <ApiImage path={current.img} alt={current.displayName} aspect="none" className="size-full p-4" />
      )}
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
      {showStatic && (
        <div aria-hidden="true" className="tv-static absolute inset-[-10%] animate-noise bg-stage-950/80" />
      )}
      <figcaption className="absolute top-2 left-2 font-display text-lg leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
        CAM 1A · SHOW STAGE
      </figcaption>
      <p className="absolute top-2 right-2 flex items-center gap-1 font-display text-lg leading-none text-stone-100">
        <span aria-hidden="true" className="inline-block size-2 animate-blink rounded-full bg-alarm" />
        REC
      </p>
    </figure>
  )
}

export default IntroMonitor
