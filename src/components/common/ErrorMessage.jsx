// Error state for a failed request: a crossed-out camera, title, friendly message and
// a Retry button. Used by AsyncContent and the detail pages.

/**
 * @param {{
 *   message?: string,
 *   onRetry?: () => void,   // no button when missing
 *   title?: string,
 * }} props
 */
function ErrorMessage({ message = 'Something went wrong.', onRetry, title = 'Camera offline' }) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded border border-alarm/40 bg-stage-900 px-6 py-8 text-center"
    >
      {/* Crossed-out security camera ("camera offline") */}
      <svg aria-hidden="true" viewBox="0 0 48 48" className="size-14 text-alarm" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
        <rect x="6" y="15" width="25" height="18" rx="2" />
        <path d="M31 21l11-6v18l-11-6z" />
        <circle cx="12" cy="21" r="1.5" fill="currentColor" stroke="none" />
        <path d="M5 43L43 5" strokeLinecap="round" />
      </svg>
      <h2 className="font-display text-3xl leading-none text-alarm">{title}</h2>
      <p className="text-stone-300">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 min-h-11 rounded border-2 border-alarm px-6 font-display text-xl text-alarm hover:bg-alarm hover:text-stage-950 focus-visible:ring-2 focus-visible:ring-alarm focus-visible:ring-offset-2 focus-visible:ring-offset-stage-950 focus-visible:outline-none"
        >
          Retry
        </button>
      )}
    </div>
  )
}

export default ErrorMessage
