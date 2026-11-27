// useTypewriter: reveals a text one character at a time, like a message being
// typed. Used by the Phone Guy card on the home page.
// With reduced motion the full text appears at once.
import { useCallback, useEffect, useState } from 'react'
import { prefersReducedMotion } from '../utils/motion.js'

/**
 * @param {string} text Full text to type.
 * @param {number} [msPerChar=30]
 * @returns {{ shown: string, done: boolean, skip: () => void }}
 */
export function useTypewriter(text, msPerChar = 30) {
  const instant = prefersReducedMotion()
  // The progress remembers which text it belongs to: a new text starts at 0.
  const [progress, setProgress] = useState({ text, count: 0 })
  const count = progress.text === text ? progress.count : 0

  useEffect(() => {
    if (instant || !text) return undefined
    let typed = 0
    const intervalId = setInterval(() => {
      typed += 1
      // Never go backwards (e.g. after "Skip" already showed everything).
      setProgress((prev) => (prev.text === text && prev.count >= typed ? prev : { text, count: typed }))
      if (typed >= text.length) clearInterval(intervalId)
    }, msPerChar)
    return () => clearInterval(intervalId)
  }, [text, msPerChar, instant])

  const skip = useCallback(() => setProgress({ text, count: text.length }), [text])

  const full = instant || count >= text.length
  return { shown: full ? text : text.slice(0, count), done: full, skip }
}
