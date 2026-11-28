// A short "file" box with a summary: the Fandom wiki text with its CC BY-SA
// attribution, or a fallback written from API fields. Used on the animatronic
// ("PERSONNEL FILE"), book ("ARCHIVE COPY") and location ("SITE REPORT") detail
// pages. Props only; the page does the fetching.
import { useId } from 'react'

// "Golden_Freddy" and "golden freddy" count as the same title.
const titleKey = (title) => String(title ?? '').replaceAll('_', ' ').trim().toLowerCase()
const sameTitle = (a, b) => titleKey(a) === titleKey(b)

/**
 * @param {{
 *   loading: boolean,
 *   bio: { text: string, resolvedTitle: string, sourceUrl: string } | null,  // wiki result (null = none)
 *   requestedTitle: string,  // the title we looked up (to detect redirects)
 *   fallbackText: string,    // dossier written from the API fields
 *   heading?: string,        // e.g. "PERSONNEL FILE", "ARCHIVE COPY", "SITE REPORT"
 *   fallbackLabel?: string,  // small label when the fallback is shown
 * }} props
 */
function BiographyPanel({
  loading,
  bio,
  requestedTitle,
  fallbackText,
  heading = 'PERSONNEL FILE',
  fallbackLabel = 'Archive record',
}) {
  const headingId = useId()
  // The wiki merged this entry into another article (e.g. Golden Freddy -> Fredbear).
  const redirected = bio?.resolvedTitle && !sameTitle(bio.resolvedTitle, requestedTitle)

  return (
    <section aria-labelledby={headingId} className="relative mt-6 border border-stage-600 bg-stage-900 p-4">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-dashed border-stage-600 pb-2">
        <h2 id={headingId} className="font-display text-xl leading-none tracking-widest text-stone-300">
          {heading}
        </h2>
        {!loading && (
          <span className="font-display text-base leading-none text-stone-500">{bio ? 'Wiki entry' : fallbackLabel}</span>
        )}
      </div>

      {loading && (
        // Only this box waits; the rest of the page is already visible.
        <div aria-hidden="true" className="space-y-2">
          <div className="h-4 w-full rounded bg-stage-700 motion-safe:animate-pulse" />
          <div className="h-4 w-4/5 rounded bg-stage-700 motion-safe:animate-pulse" />
        </div>
      )}

      {!loading && redirected && (
        <p className="mb-2 text-sm text-stone-400">From the wiki article “{bio.resolvedTitle}”</p>
      )}

      {/* Plain text only: React escapes it, no HTML from the wiki is ever inserted. */}
      {!loading && <p className="max-w-prose leading-relaxed text-stone-200">{bio ? bio.text : fallbackText}</p>}

      {!loading && bio && (
        <p className="mt-3 text-xs text-stone-500">
          Source:{' '}
          <a
            href={bio.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded text-stone-400 underline underline-offset-2 hover:text-stone-200 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
          >
            Five Nights at Freddy&apos;s Wiki (Fandom)
          </a>
          , CC BY-SA
        </p>
      )}
    </section>
  )
}

export default BiographyPanel
