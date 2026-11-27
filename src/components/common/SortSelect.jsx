// Sort dropdown for list pages. Reuses SelectFilter, but a sort always has a
// value: the first option is the default and takes the place of "All".
// Used on the Animatronics and Books pages.
import SelectFilter from './SelectFilter.jsx'

/**
 * @param {{
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string }>, // first one = default
 *   label?: string,
 * }} props
 */
function SortSelect({ value, onChange, options, label = 'Sort' }) {
  const [defaultOption, ...others] = options
  // SelectFilter's "" option shows the default sort; picking it gives the default value back.
  return (
    <SelectFilter
      label={label}
      value={value === defaultOption.value ? '' : value}
      onChange={(next) => onChange(next || defaultOption.value)}
      options={others}
      allLabel={defaultOption.label}
    />
  )
}

export default SortSelect
