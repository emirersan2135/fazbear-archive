// URL state hooks: keep search and filter values in the URL (?q=freddy&type=toy),
// so they survive a refresh, work with the back button and can be shared as a link.
// Used by: the Animatronics, Locations and Books list pages (search box + filters).
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDebounce } from './useDebounce.js'

/**
 * One URL query parameter as state.
 *
 * @param {string} name Query parameter name, e.g. "type".
 * @param {string} [defaultValue=""] Value when the parameter is missing.
 * @returns {[string, (next: string) => void]}
 */
export function useUrlParam(name, defaultValue = '') {
  const [searchParams, setSearchParams] = useSearchParams()
  const value = searchParams.get(name) ?? defaultValue

  const setValue = useCallback(
    (next) => {
      const text = next === null || next === undefined ? '' : String(next)
      // Functional update: start from the CURRENT params, so other parameters
      // (e.g. ?type= while we change ?q=) are never lost.
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          // Empty (or default) values are removed to keep the URL clean.
          if (text.trim() === '' || text === defaultValue) params.delete(name)
          else params.set(name, text)
          return params
        },
        // replace: typing does not add one history entry per change.
        { replace: true },
      )
    },
    [name, defaultValue, setSearchParams],
  )

  return [value, setValue]
}

/**
 * A search box whose text is written to the URL after the user stops typing.
 *
 * @param {string} [name="q"] Query parameter name.
 * @param {number} [delay=400] Debounce delay in ms.
 * @returns {[string, (text: string) => void, string]}
 *   [inputValue, setInputValue, committedQuery]
 *   - inputValue: what the input shows, updates instantly
 *   - committedQuery: the (trimmed) value in the URL; filter/search with this
 */
export function useDebouncedUrlSearch(name = 'q', delay = 400) {
  const [committedQuery, setCommittedQuery] = useUrlParam(name)
  const [inputValue, setInputValue] = useState(committedQuery)
  const debouncedInput = useDebounce(inputValue, delay)

  // The last value WE wrote to the URL. It tells our own updates apart from
  // changes made from outside (navbar link, back button).
  const lastWrittenRef = useRef(committedQuery)

  // Latest URL value, readable inside the effect below without making it a dependency.
  const committedRef = useRef(committedQuery)
  useEffect(() => {
    committedRef.current = committedQuery
  })

  // Typing -> URL (debounced).
  // Runs only when the debounced text changes. If it also ran on committedQuery
  // changes, an outside reset would be immediately overwritten by the old text.
  useEffect(() => {
    const next = debouncedInput.trim()
    if (next === committedRef.current) return
    lastWrittenRef.current = next
    setCommittedQuery(next)
  }, [debouncedInput, setCommittedQuery])

  // URL -> input.
  // Edge case a) The user types "golden " (trailing space). We write the trimmed
  //   "golden" to the URL. When the URL then changes, we must NOT copy "golden"
  //   back into the input, or the space the user just typed would disappear.
  //   That is why our own writes (lastWrittenRef) are ignored here, and the
  //   comparison above uses trim().
  // Edge case b) The URL changes from outside, e.g. the navbar link to
  //   /animatronics drops all params. The input must follow and become empty.
  useEffect(() => {
    if (committedQuery === lastWrittenRef.current) return // our own update
    lastWrittenRef.current = committedQuery
    setInputValue(committedQuery)
  }, [committedQuery])

  return [inputValue, setInputValue, committedQuery]
}
