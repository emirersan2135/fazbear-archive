// Controlled search input with a magnifier icon and a clear (×) button.
// Used on the Animatronics, Locations and Books list pages.
import { useId, useRef } from 'react'

/**
 * @param {{
 *   value: string,
 *   onChange: (value: string) => void,
 *   placeholder?: string,
 *   label?: string,   // read by screen readers (visually hidden)
 * }} props
 */
function SearchBar({ value, onChange, placeholder = 'Search…', label = 'Search' }) {
  const inputId = useId()
  const inputRef = useRef(null)

  function clear() {
    onChange('')
    inputRef.current?.focus() // keep the keyboard user in the search box
  }

  return (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-stone-400"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="11" cy="11" r="7" />
        <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
      </svg>
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-11 w-full rounded border border-stage-600 bg-stage-800 pr-10 pl-10 pointer-coarse:pr-12 text-stone-100 placeholder:text-stone-500 focus-visible:border-monitor focus-visible:ring-2 focus-visible:ring-monitor/50 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 pointer-coarse:right-0 pointer-coarse:size-11 place-items-center rounded text-xl leading-none text-stone-400 hover:text-stone-100 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  )
}

export default SearchBar
