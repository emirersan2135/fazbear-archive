// useTimedSequence: runs a list of named steps one after another, each for a
// fixed time, then goes back to idle. The step is the single "phase" state of
// an effect. Used by the defense effects (mask, flashlight, music box).
import { useCallback, useEffect, useState } from 'react'

/**
 * @param {Array<{ name: string, ms: number }>} steps The timeline.
 * @returns {{
 *   step: { name: string, ms: number } | null, // current step, null = idle
 *   stepIndex: number,                          // -1 when idle
 *   running: boolean,
 *   start: () => void,
 *   stop: () => void,
 * }}
 */
export function useTimedSequence(steps) {
  const [stepIndex, setStepIndex] = useState(-1)
  const step = stepIndex >= 0 ? (steps[stepIndex] ?? null) : null

  // One timer per step. The cleanup clears it when the step changes, when the
  // sequence is stopped and when the component unmounts.
  useEffect(() => {
    if (!step) return undefined
    const timeoutId = setTimeout(() => {
      setStepIndex((index) => (index + 1 < steps.length ? index + 1 : -1))
    }, step.ms)
    return () => clearTimeout(timeoutId)
  }, [step, steps.length])

  const start = useCallback(() => setStepIndex(0), [])
  const stop = useCallback(() => setStepIndex(-1), [])

  return { step, stepIndex, running: step !== null, start, stop }
}
