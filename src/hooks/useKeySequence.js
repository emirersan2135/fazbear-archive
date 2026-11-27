// useKeySequence: calls a function when the user types a secret sequence
// anywhere on the page (not inside form fields).
// Used by: the "Bite of '87" easter egg (typing 1987) in the layout.
import { useEffect, useRef } from 'react'

/**
 * True when the key press happens inside something the user is typing in.
 *
 * @param {EventTarget | null} target
 */
function isTypingTarget(target) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/**
 * @param {string} sequence Keys to type in order, e.g. "1987" (case-insensitive).
 * @param {() => void} onMatch Called each time the full sequence is typed.
 */
export function useKeySequence(sequence, onMatch) {
  // Keep the latest callback without re-adding the listener on every render.
  const onMatchRef = useRef(onMatch)
  useEffect(() => {
    onMatchRef.current = onMatch
  })

  useEffect(() => {
    const target = String(sequence ?? '').toLowerCase()
    if (!target) return undefined

    // Only the last N keys are kept (N = sequence length).
    let recentKeys = ''

    function handleKeyDown(event) {
      if (isTypingTarget(event.target)) return
      // Ignore shortcuts (Cmd+1...) and special keys (Shift, Arrow...).
      if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return

      recentKeys = (recentKeys + event.key.toLowerCase()).slice(-target.length)
      if (recentKeys === target) {
        recentKeys = ''
        onMatchRef.current?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sequence])
}
