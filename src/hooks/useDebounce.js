// useDebounce: delays a fast-changing value (like a search input) so work
// that depends on it (filtering, URL updates, API search) does not run on every keystroke.
// Used by: useDebouncedUrlSearch, and any search box.
import { useEffect, useState } from 'react'

/**
 * Returns `value`, but only after it has stopped changing for `delay` ms.
 *
 * @template T
 * @param {T} value The fast-changing value.
 * @param {number} [delay=400] Quiet time in milliseconds.
 * @returns {T} The debounced value.
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delay)
    // A new value before the timer ends cancels the old timer and starts again.
    return () => clearTimeout(timeoutId)
  }, [value, delay])

  return debouncedValue
}
