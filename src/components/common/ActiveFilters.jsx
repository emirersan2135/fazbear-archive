// Removable chips for the active search and filters, plus "Clear all".
// Used under the FilterBar on the list pages. Renders nothing when no filter is active.

/**
 * @param {{
 *   filters: Array<{ key: string, label: string, value: string, onRemove: () => void }>,
 *   onClearAll?: () => void,
 * }} props
 */
function ActiveFilters({ filters, onClearAll }) {
  const active = filters.filter((filter) => filter.value)
  if (active.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters" role="group">
      {active.map((filter) => (
        <button
          key={filter.key}
          type="button"
          onClick={filter.onRemove}
          aria-label={`Remove ${filter.label}: ${filter.value}`}
          className="inline-flex min-h-8 items-center pointer-coarse:min-h-11 gap-1.5 rounded-full border border-monitor/50 bg-monitor/10 px-3 text-sm text-monitor hover:bg-monitor/20 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
        >
          <span className="text-stone-400">{filter.label}:</span>
          {filter.value}
          <span aria-hidden="true" className="text-base leading-none">
            ×
          </span>
        </button>
      ))}
      {onClearAll && (
        <button
          type="button"
          onClick={onClearAll}
          className="min-h-8 rounded px-2 pointer-coarse:min-h-11 text-sm text-stone-400 underline-offset-2 hover:text-stone-100 hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
        >
          Clear all
        </button>
      )}
    </div>
  )
}

export default ActiveFilters
