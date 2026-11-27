// Reusable full-screen glitch: static, scanlines and jittering RGB-split text
// for a short moment. Used by the easter eggs (Bite of '87, Golden Freddy).
import { useEffect, useRef } from 'react'
import GlitchText from './GlitchText.jsx'

/**
 * @param {{
 *   visible: boolean,
 *   text?: string,
 *   onDone?: () => void,   // called after durationMs, e.g. to hide the overlay
 *   durationMs?: number,
 * }} props
 */
function GlitchOverlay({ visible, text = '', onDone, durationMs = 1000 }) {
  // Latest onDone without restarting the timer when the parent re-renders.
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  })

  useEffect(() => {
    if (!visible) return undefined
    const timeoutId = setTimeout(() => onDoneRef.current?.(), durationMs)
    return () => clearTimeout(timeoutId)
  }, [visible, durationMs])

  return (
    <>
      {/* Always in the page, so screen readers notice when text appears in it */}
      <div aria-live="polite" className="sr-only">
        {visible ? text : ''}
      </div>

      {visible && (
        <div role="presentation" className="pointer-events-none fixed inset-0 z-70 grid place-items-center overflow-hidden bg-stage-950/85">
          <div className="tv-static absolute inset-[-10%] animate-noise" />
          <div className="scanlines absolute inset-0" />
          {/* Short red/blue flash bars, like a broken signal */}
          <div className="absolute inset-x-0 top-1/3 h-6 animate-glitch bg-alarm/20" />
          <div className="absolute inset-x-0 top-2/3 h-3 animate-glitch bg-cyan-400/20 [animation-direction:reverse]" />

          {text && <GlitchText text={text} className="text-5xl sm:text-7xl" />}
        </div>
      )}
    </>
  )
}

export default GlitchOverlay
