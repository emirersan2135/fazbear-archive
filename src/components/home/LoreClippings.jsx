// The lore overview as yellowed newspaper clippings pinned to a dark wall.
//
// A note from me: the first FNaF game never tells its story directly. It hides
// it in newspaper clippings that appear on the wall of the office, and you only
// notice them if you pay attention. That's why the lore on this page is pinned
// to a wall as clippings too, instead of being one long block of text.

// Slight, different tilt per clipping (straightens on hover, motion-safe only).
const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1']

/**
 * @param {{
 *   heading: string,
 *   subheading: string,
 *   clippings: Array<{ headline: string, body: string }>,
 * }} props
 */
function LoreClippings({ heading, subheading, clippings }) {
  return (
    // id + tabIndex: target of "Uncover the Lore" (focus moves here after scrolling).
    <section
      id="lore"
      tabIndex={-1}
      aria-labelledby="lore-title"
      className="scroll-mt-24 rounded border border-stage-700 bg-stage-900 bg-[radial-gradient(ellipse_at_top,rgb(255_255_255/0.04),transparent_60%)] px-4 py-10 focus:outline-none sm:px-8"
    >
      <p className="font-display text-xl leading-none text-monitor">{subheading}</p>
      <h2 id="lore-title" className="mt-2 font-display text-4xl leading-none text-spotlight sm:text-5xl">
        {heading}
      </h2>

      <div className="mt-8 grid gap-8 md:grid-cols-3">
        {clippings.map((clipping, index) => (
          <article
            key={clipping.headline}
            className={`relative ${TILTS[index % TILTS.length]} bg-[linear-gradient(160deg,#efe3c2,#dccb9c_60%,#cdb985)] px-5 pt-7 pb-5 text-stone-900 shadow-[6px_10px_20px_rgb(0_0_0/0.6)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:rotate-0`}
          >
            {/* Red pin */}
            <span
              aria-hidden="true"
              className="absolute -top-2 left-1/2 size-5 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ff8a8a,#b91c1c_60%,#5b0d0d)] shadow-[0_3px_4px_rgb(0_0_0/0.6)]"
            />
            <h3 className="border-b-2 border-stone-800/60 pb-2 font-serif text-xl leading-tight font-bold tracking-tight uppercase">
              {clipping.headline}
            </h3>
            <p className="mt-3 font-serif text-[0.95rem] leading-relaxed text-stone-800">{clipping.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default LoreClippings
