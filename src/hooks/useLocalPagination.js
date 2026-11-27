// useLocalPagination: "Load more" for lists that are already fully loaded in
// memory. Shows pageSize items first, then pageSize more on each click.
// Used by: Animatronics (main cast), Locations and Books list pages.
import { useState } from 'react'

/**
 * @template T
 * @param {T[]} items The full (already filtered) list.
 * @param {number} [pageSize=24] Items per "page".
 * @param {string | number} [resetKey] When this changes (e.g. a filter or search
 *   changes), the list goes back to the first page. Use a string such as `${q}|${type}`.
 * @returns {{ visibleItems: T[], hasMore: boolean, showMore: () => void, shownCount: number, totalCount: number }}
 */
export function useLocalPagination(items, pageSize = 24, resetKey) {
  // The count is stored together with the resetKey it belongs to. If the key
  // has changed since, the stored count is ignored and we start at pageSize.
  // This resets instantly during render, without an extra effect.
  const [page, setPage] = useState({ key: resetKey, count: pageSize })
  const limit = page.key === resetKey ? page.count : pageSize

  const list = Array.isArray(items) ? items : []
  const totalCount = list.length
  const visibleItems = list.slice(0, limit)

  function showMore() {
    setPage({ key: resetKey, count: limit + pageSize })
  }

  return {
    visibleItems,
    hasMore: limit < totalCount,
    showMore,
    shownCount: visibleItems.length,
    totalCount,
  }
}
