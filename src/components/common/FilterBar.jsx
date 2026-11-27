// Layout wrapper for the search + filter row of every list page, with a
// result summary ("Showing 24 of 53"). Stacked on mobile, one row on desktop.

/**
 * @param {{
 *   children: import('react').ReactNode, // SearchBar, SelectFilter(s)...
 *   summary?: import('react').ReactNode,
 * }} props
 */
function FilterBar({ children, summary }) {
  return (
    <div className="rounded border border-stage-700 bg-stage-900/80 p-3 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">{children}</div>
      {summary && (
        // aria-live: screen readers hear the new count after filtering.
        <p aria-live="polite" className="mt-3 font-display text-lg leading-none text-stone-400">
          {summary}
        </p>
      )}
    </div>
  )
}

export default FilterBar
