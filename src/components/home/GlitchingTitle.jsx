// The home page title, which glitches for a moment every 5-10 seconds: a short
// jitter (the shared glitch keyframes) with a red/cyan RGB split, like the
// twitching faces on the FNaF title screen. Only transform and text-shadow
// change, so the text stays readable and nothing around it moves.
// No glitch while the tab is hidden or with reduced motion.
import { useEffect, useState } from 'react'
import { usePageVisible } from '../../hooks/usePageVisible.js'
import { prefersReducedMotion } from '../../utils/motion.js'

const randomBetween = (min, max) => min + Math.random() * (max - min)

/** @param {{ text: string, className?: string }} props */
function GlitchingTitle({ text, className = '' }) {
  const visible = usePageVisible()
  const [glitching, setGlitching] = useState(false)

  useEffect(() => {
    if (!visible || prefersReducedMotion()) return undefined
    let timeoutId
    // Wait 5-10 s, glitch for 120-200 ms, repeat. The cleanup stops the chain.
    function scheduleNext() {
      timeoutId = setTimeout(() => {
        setGlitching(true)
        timeoutId = setTimeout(() => {
          setGlitching(false)
          scheduleNext()
        }, randomBetween(120, 200))
      }, randomBetween(5000, 10000))
    }
    scheduleNext()
    return () => {
      clearTimeout(timeoutId)
      setGlitching(false)
    }
  }, [visible])

  return (
    <h1
      className={`${className} ${glitching ? 'animate-glitch [text-shadow:3px_0_#ff3b3b,-3px_0_#22d3ee]' : ''}`}
    >
      {text}
    </h1>
  )
}

export default GlitchingTitle
