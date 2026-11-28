// Layout wrapper for the search + filters of every list page:
// the search field on its own full-width row, the filters below it in a
// responsive grid (2 columns on phones, up to 4 on desktop), then the summary.

/**
 * @param {{
 *   search?: import('react').ReactNode,    // the SearchBar (the Timeline has none)
 *   children?: import('react').ReactNode,  // SelectFilter(s), toggles...
 *   summary?: import('react').ReactNode,   // "Showing 24 of 53"
 * }} props
 */
function FilterBar({ search, children, summary }) {
  return (
    <div className="rounded border border-stage-700 bg-stage-900/80 p-3 sm:p-4">
      {/* Full width: the search text can never be squeezed by the filters. */}
      {search && <div className="w-full">{search}</div>}

      {children && (
        // items-end: a toggle without a label lines up with the dropdowns.
        <div className="mt-3 grid first:mt-0 grid-cols-2 items-end gap-3 lg:grid-cols-4">{children}</div>
      )}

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
