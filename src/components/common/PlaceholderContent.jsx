// PLACEHOLDER: shared body of the temporary pages until the real pages are built.
// Delete this file once no page uses it anymore.
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

/**
 * @param {{ title: string, detail?: string }} props
 */
function PlaceholderContent({ title, detail }) {
  useDocumentTitle(title)

  return (
    <section className="animate-fade-in py-12 text-center">
      <h1 className="font-display text-5xl text-spotlight sm:text-6xl">{title}</h1>
      {detail && <p className="mt-2 font-display text-2xl text-stone-300">{detail}</p>}
      <p className="mt-4 font-display text-xl text-monitor">Coming soon…</p>
    </section>
  )
}

export default PlaceholderContent
