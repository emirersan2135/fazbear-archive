// useLocalStorage: useState that is saved in localStorage, so the value
// survives page refreshes and browser restarts.
// Used by: FavoritesContext (favorites list), and later small user settings.
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Reads and parses a stored value. Any problem falls back to initialValue.
 *
 * @param {string | null} raw The raw string from localStorage.
 * @param {any} initialValue Fallback value.
 * @param {(value: any) => any} [validate] Returns the value to use, or undefined if invalid.
 */
function parseStored(raw, initialValue, validate) {
  if (raw === null) return initialValue
  try {
    const parsed = JSON.parse(raw)
    if (!validate) return parsed
    const checked = validate(parsed)
    return checked === undefined ? initialValue : checked
  } catch {
    return initialValue // corrupt JSON
  }
}

/**
 * Reads the current value for `key` from localStorage.
 */
function readStorage(key, initialValue, validate) {
  try {
    return parseStored(localStorage.getItem(key), initialValue, validate)
  } catch {
    return initialValue // storage disabled (e.g. some private modes)
  }
}

/**
 * Like useState, but persisted as JSON in localStorage under `key`.
 * The key is expected to stay the same for the component's whole life.
 *
 * @template T
 * @param {string} key localStorage key.
 * @param {T} initialValue Used when nothing (valid) is stored.
 * @param {(value: any) => T | undefined} [validate] Checks and cleans the stored
 *   value. Return the value to use, or undefined to fall back to initialValue.
 * @returns {[T, (next: T | ((prev: T) => T)) => void]}
 */
export function useLocalStorage(key, initialValue, validate) {
  // Lazy initializer: localStorage is read only once, on the first render.
  const [value, setValue] = useState(() => readStorage(key, initialValue, validate))

  // Keep the latest initialValue/validate without re-subscribing to events
  // when the caller passes new inline functions/arrays on every render.
  const optionsRef = useRef({ initialValue, validate })
  useEffect(() => {
    optionsRef.current = { initialValue, validate }
  })

  // Save every change. Writing in an effect (not inside setValue) keeps the
  // state updater pure, which matters in StrictMode.
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or disabled: the value still works for this visit.
    }
  }, [key, value])

  // Another tab changed the same key: pick up its value.
  // (The "storage" event only fires in OTHER tabs, never in the one that wrote.)
  useEffect(() => {
    function handleStorage(event) {
      if (event.storageArea !== localStorage) return
      // event.key is null when the other tab called localStorage.clear().
      if (event.key !== key && event.key !== null) return
      const { initialValue: fallback, validate: check } = optionsRef.current
      setValue(parseStored(event.newValue, fallback, check))
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key])

  // Same API as useState's setter, including functional updates: setValue((prev) => ...)
  const setStoredValue = useCallback((next) => {
    setValue((prev) => (typeof next === 'function' ? next(prev) : next))
  }, [])

  return [value, setStoredValue]
}
