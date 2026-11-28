// useInView: tells whether an element has scrolled into the viewport, using
// the browser's IntersectionObserver (no scroll listeners).
// Used by: the Timeline page (year nodes fade in when they appear).
import { useEffect, useRef, useState } from 'react'

/**
 * @param {{ rootMargin?: string, once?: boolean }} [options]
 *   rootMargin: grow/shrink the viewport box, e.g. "0px 0px -10% 0px" (count as
 *   visible a little after the element enters from below).
 *   once: stop watching after the first time it is visible (default true).
 * @returns {[import('react').RefObject<HTMLElement>, boolean]} [ref, inView]
 */
export function useInView({ rootMargin = '0px 0px -10% 0px', once = true } = {}) {
  const ref = useRef(null)
  // Without IntersectionObserver (very old browsers) everything simply counts as visible.
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin },
    )
    observer.observe(node)
    // Cleanup: stop observing when the element unmounts or the options change.
    return () => observer.disconnect()
  }, [rootMargin, once])

  return [ref, inView]
}
