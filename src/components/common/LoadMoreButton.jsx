// "Showing X of Y" + "Load more" under a list. When everything is visible it
// says "End of the tape". Used with useLocalPagination on every list page.

/**
 * @param {{
 *   onClick: () => void,
 *   shownCount: number,
 *   totalCount: number,
 *   hasMore: boolean,
 * }} props
 */
function LoadMoreButton({ onClick, shownCount, totalCount, hasMore }) {
  if (totalCount === 0) return null

  return (
    <div className="mt-8 flex flex-col items-center gap-3 text-center">
      {hasMore ? (
        <>
          <p className="font-display text-lg leading-none text-stone-400">
            Showing {shownCount} of {totalCount}
          </p>
          <button
            type="button"
            onClick={onClick}
            className="min-h-11 rounded border-2 border-monitor px-6 font-display text-xl text-monitor hover:bg-monitor hover:text-stage-950 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:ring-offset-2 focus-visible:ring-offset-stage-950 focus-visible:outline-none"
          >
            Load more
          </button>
        </>
      ) : (
        <p className="font-display text-lg leading-none text-stone-500">End of the tape · all {totalCount} shown</p>
      )}
    </div>
  )
}

export default LoadMoreButton
