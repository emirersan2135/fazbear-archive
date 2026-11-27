// Labeled dropdown for one filter (type, animal, game, series, sort...).
// Used on the list pages next to the SearchBar. Same props as before; the
// native <select> was replaced by the themed, accessible Dropdown.
import { useId } from 'react'
import Dropdown from './Dropdown.jsx'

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
  const labelId = useId()
  const allOptions = [{ value: '', label: allLabel }, ...options]

  return (
    // min-w-0: inside the FilterBar grid a long value truncates instead of widening the page.
    <div className="flex w-full min-w-0 flex-col gap-1">
      <span id={labelId} className="font-display text-base leading-none text-stone-400">
        {label}
      </span>
      <Dropdown labelId={labelId} value={value} onChange={onChange} options={allOptions} />
    </div>
  )
}

export default SelectFilter
