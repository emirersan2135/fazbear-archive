// Error state for a failed request: red REC icon, title, friendly message and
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
      {/* REC-style icon */}
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full border-2 border-alarm">
        <span className="size-4 animate-blink rounded-full bg-alarm" />
      </span>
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
