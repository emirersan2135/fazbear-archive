// Picks what to show for a request: loading, error, empty or the content.
// Every list and detail page wraps its content in this, so the same
// if/else chain is not repeated in each page. A page just passes the useFetch
// state and its normal JSX as children.
import LoadingGrid from './LoadingGrid.jsx'
import ErrorMessage from './ErrorMessage.jsx'
import EmptyState from './EmptyState.jsx'

/**
 * @param {{
 *   loading: boolean,
 *   error?: Error | null,
 *   onRetry?: () => void,
 *   isEmpty?: boolean,
 *   loadingFallback?: import('react').ReactNode,  // default: <LoadingGrid />
 *   emptyFallback?: import('react').ReactNode,    // default: <EmptyState />
 *   children: import('react').ReactNode,
 * }} props
 */
function AsyncContent({ loading, error, onRetry, isEmpty = false, loadingFallback, emptyFallback, children }) {
  if (loading) return loadingFallback ?? <LoadingGrid />
  if (error) return <ErrorMessage message={error.message} onRetry={onRetry} />
  if (isEmpty) return emptyFallback ?? <EmptyState />
  return children
}

export default AsyncContent
