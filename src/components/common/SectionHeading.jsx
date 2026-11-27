// Small section title with a thin divider line, for sections inside detail
// pages ("Related animatronics", "Quotes", "Other cameras").

/**
 * @param {{
 *   title: string,
 *   children?: import('react').ReactNode, // optional right-side content (link, count...)
 * }} props
 */
function SectionHeading({ title, children }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <h2 className="font-display text-3xl leading-none text-stone-100">{title}</h2>
      <span aria-hidden="true" className="h-px flex-1 bg-stage-600" />
      {children}
    </div>
  )
}

export default SectionHeading
