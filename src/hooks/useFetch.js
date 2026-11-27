// useFetch: the one hook every page uses to load API data.
// It gives each request a loading state, an error state and a retry function,
// and cancels the request when the page changes or closes.
// Used by: every list and detail page (animatronics, locations, books, home...).
import { useCallback, useEffect, useState } from 'react'

const LOADING_STATE = { data: null, loading: true, error: null }

// True when two dependency arrays hold the same values (like React's own check).
function sameDeps(a, b) {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]))
}

/**
 * Runs an async request and tracks its state.
 *
 * @param {(signal: AbortSignal) => Promise<any>} fetcher Function that starts the request.
 * @param {Array} deps Values the request depends on (e.g. [id]). A change starts a new request.
 * @returns {{ data: any, loading: boolean, error: Error | null, retry: () => void }}
 *
 * @example
 * const { data, loading, error, retry } = useFetch((signal) => getCharacter(id, { signal }), [id])
 */
export function useFetch(fetcher, deps = []) {
  const [state, setState] = useState(LOADING_STATE)
  const [retryCount, setRetryCount] = useState(0)

  // When deps change (e.g. /animatronics/1 -> /animatronics/2), reset to
  // "loading" DURING render, not in an effect. With an effect, the old page's
  // data would be painted once before the reset, so it would briefly flash.
  // This is React's recommended "adjust state when a prop changes" pattern.
  const [prevDeps, setPrevDeps] = useState(deps)
  if (!sameDeps(prevDeps, deps)) {
    setPrevDeps(deps)
    setState(LOADING_STATE)
  }

  useEffect(() => {
    const controller = new AbortController()

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        // An abort is us cancelling an old request on purpose, not a failure.
        if (controller.signal.aborted || error?.name === 'AbortError') return
        setState({ data: null, loading: false, error })
      })

    // Cleanup: cancel the request when deps change or the component unmounts.
    return () => controller.abort()

    // Why deps are passed in explicitly: `fetcher` is a new arrow function on
    // every render. If it were a dependency, the effect would run (and fetch)
    // after every single render. The caller lists the real inputs instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, retryCount])

  // Stable reference (useCallback with no deps), so it can be passed to
  // buttons/components without causing re-renders.
  const retry = useCallback(() => {
    setState(LOADING_STATE)
    setRetryCount((count) => count + 1)
  }, [])

  return { ...state, retry }
}
