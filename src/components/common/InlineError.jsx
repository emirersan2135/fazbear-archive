// One-line error with a Retry link, for a secondary part of a page (related
// records, recorded messages). The page itself stays usable; only that part
// is missing. Full-page errors use ErrorMessage instead.

/**
 * @param {{ message: string, onRetry: () => void, className?: string }} props
 */
function InlineError({ message, onRetry, className = '' }) {
  return (
    <p role="alert" className={`text-stone-400 ${className}`}>
      {message}{' '}
      <button
        type="button"
        onClick={onRetry}
        className="rounded text-monitor underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
      >
        Retry
      </button>
    </p>
  )
}

export default InlineError
