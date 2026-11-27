// Shown when a search or filter has no results ("No signal").
// Used by AsyncContent on the list pages and on the Favorites page.

/**
 * @param {{
 *   title?: string,
 *   message?: string,
 *   children?: import('react').ReactNode, // action, e.g. a "Clear filters" button
 * }} props
 */
function EmptyState({ title = 'No signal', message = 'Nothing matches here.', children }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded border border-dashed border-stage-600 bg-stage-900/60 px-6 py-10 text-center">
      <div aria-hidden="true" className="tv-static grid h-16 w-24 place-items-center border-2 border-stage-600 bg-stage-950">
        <span className="font-display text-sm text-stone-500">NO FEED</span>
      </div>
      <h2 className="font-display text-3xl leading-none text-stone-200">{title}</h2>
      {message && <p className="text-stone-400">{message}</p>}
      {children && <div className="mt-1 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

export default EmptyState
