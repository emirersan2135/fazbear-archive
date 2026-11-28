// Responsive grid for cards. Each child becomes a list item, so screen readers
// announce "list, 24 items". Used by every list page and by LoadingGrid.
import { Children } from 'react'

const COLUMN_CLASSES = {
  // Characters and books: 2 / 3 / 4 columns.
  default: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  // Camera feeds (locations) are wide, so fewer columns: 1 / 2 / 3.
  feed: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  // "Monitor wall": many small feeds side by side, like a wall of screens.
  wall: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  // Timeline: the cards sit in one half of the page on desktop, so at most 3.
  timeline: 'grid-cols-2 sm:grid-cols-3',
}

/**
 * @param {{
 *   children: import('react').ReactNode,
 *   columns?: 'default' | 'feed' | 'wall' | 'timeline',
 * }} props
 */
function CardGrid({ children, columns = 'default' }) {
  return (
    <ul className={`grid gap-3 sm:gap-5 ${COLUMN_CLASSES[columns] ?? COLUMN_CLASSES.default}`}>
      {/* Children.map keeps each child's key, so React key rules still hold. */}
      {Children.map(children, (child) => (
        <li className="flex">{child}</li>
      ))}
    </ul>
  )
}

export default CardGrid
