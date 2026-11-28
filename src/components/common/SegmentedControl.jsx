// A small group of toggle buttons where exactly one is active (e.g. the
// "Monitor wall / Grid" view switch on the Locations page).

/**
 * @param {{
 *   label: string,   // visible label above the buttons, also the group's name
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string }>,
 * }} props
 */
function SegmentedControl({ label, value, onChange, options }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="font-display text-base leading-none text-stone-400">{label}</span>
      <div role="group" aria-label={label} className="flex h-11 overflow-hidden rounded border-2 pointer-coarse:h-12 border-stone-500">
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`min-w-0 flex-1 truncate px-2 font-display text-lg leading-none focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none focus-visible:ring-inset ${
                active ? 'bg-monitor text-stage-950' : 'bg-stage-800 text-stone-300 hover:text-stone-100'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SegmentedControl
