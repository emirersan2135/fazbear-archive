// "Personnel file" box with a character's short biography: the Fandom wiki text
// with its CC BY-SA attribution, or the archive dossier built from API fields.
// Used on the animatronic detail page. Props only; the page does the fetching.

/**
 * @param {{
 *   loading: boolean,
 *   bio: { text: string, sourceUrl: string } | null,  // wiki result (null = none)
 *   fallbackText: string,                              // dossier from characterDossier.js
 * }} props
 */
function BiographyPanel({ loading, bio, fallbackText }) {
  return (
    <section aria-labelledby="bio-heading" className="relative mt-6 border border-stage-600 bg-stage-900 p-4">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-dashed border-stage-600 pb-2">
        <h2 id="bio-heading" className="font-display text-xl leading-none tracking-widest text-stone-300">
          PERSONNEL FILE
        </h2>
        {!loading && (
          <span className="font-display text-base leading-none text-stone-500">{bio ? 'Wiki entry' : 'Archive record'}</span>
        )}
      </div>

      {loading && (
        // Only this box waits; the rest of the page is already visible.
        <div aria-hidden="true" className="space-y-2">
          <div className="h-4 w-full rounded bg-stage-700 motion-safe:animate-pulse" />
          <div className="h-4 w-4/5 rounded bg-stage-700 motion-safe:animate-pulse" />
        </div>
      )}

      {/* Plain text only: React escapes it, no HTML from the wiki is ever inserted. */}
      {!loading && <p className="leading-relaxed text-stone-200">{bio ? bio.text : fallbackText}</p>}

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
