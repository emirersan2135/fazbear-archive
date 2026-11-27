// Small cassette icon shown on character cards that have recorded messages
// (quotes in the API). Used by CharacterCard and the "Has recorded messages" filter.

/**
 * @param {{ decorative?: boolean }} props
 *   decorative: true when text next to it already says the same (e.g. inside
 *   the filter button), so screen readers don't hear it twice.
 */
function CassetteBadge({ decorative = false }) {
  const a11y = decorative
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': 'Has recorded messages', title: 'Has recorded messages' }

  return (
    <span
      {...a11y}
      className="inline-grid size-8 shrink-0 place-items-center rounded-full border border-spotlight/60 bg-stage-950/85 text-spotlight backdrop-blur-sm"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="2" />
        <circle cx="8.5" cy="11" r="2" />
        <circle cx="15.5" cy="11" r="2" />
        <path d="M10.5 11h3M7 19l1.5-3h7l1.5 3" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export default CassetteBadge
