// useHoldToFill: progress from 0 to 1 that only grows while something is held
// down (mouse, touch or keyboard). Releasing pauses it, it never goes back.
// Used by the "Wind Up Music Box" control on the Puppet's page.
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * @param {{
 *   durationMs: number,          // holding this long fills 0 -> 1
 *   onComplete?: () => void,     // called once when progress reaches 1
 *   disabled?: boolean,
 * }} options
 * @returns {{ progress: number, holding: boolean, startHold: () => void, stopHold: () => void, reset: () => void }}
 */
export function useHoldToFill({ durationMs, onComplete, disabled = false }) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)

  // Latest callback without restarting the animation loop.
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  })

  // While holding: requestAnimationFrame adds the time since the last frame.
  // It is smooth and pauses automatically in background tabs.
  useEffect(() => {
    if (!holding) return undefined
    let frameId
    let lastTime = performance.now()

    function tick(now) {
      const delta = now - lastTime
      lastTime = now
      setProgress((value) => Math.min(1, value + delta / durationMs))
      frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [holding, durationMs])

  // Full: stop holding and report it once.
  useEffect(() => {
    if (progress < 1) return
    setHolding(false)
    onCompleteRef.current?.()
  }, [progress])

  const startHold = useCallback(() => {
    if (!disabled) setHolding(true)
  }, [disabled])
  const stopHold = useCallback(() => setHolding(false), [])
  const reset = useCallback(() => {
    setHolding(false)
    setProgress(0)
  }, [])

  return { progress, holding, startHold, stopHold, reset }
}
