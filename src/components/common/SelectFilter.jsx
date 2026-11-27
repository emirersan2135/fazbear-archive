// Labeled native <select> for one filter (type, animal, game, series...).
// Used on the list pages next to the SearchBar.
import { useId } from 'react'

/**
 * @param {{
 *   label: string,
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string, count?: number }>,
 *   allLabel?: string,   // text of the "no filter" option (value "")
 * }} props
 */
function SelectFilter({ label, value, onChange, options, allLabel = 'All' }) {
  const selectId = useId()

  return (
    <div className="flex w-full flex-col gap-1 sm:w-auto sm:min-w-44">
      <label htmlFor={selectId} className="font-display text-base leading-none text-stone-400">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded border border-stage-600 bg-stage-800 pr-9 pl-3 text-stone-100 focus-visible:border-monitor focus-visible:ring-2 focus-visible:ring-monitor/50 focus-visible:outline-none"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {typeof option.count === 'number' ? `${option.label} (${option.count})` : option.label}
            </option>
          ))}
        </select>
        {/* Custom arrow, because appearance-none removes the native one */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-stone-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>
  )
}

export default SelectFilter
