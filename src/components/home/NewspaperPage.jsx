// A full old broadsheet page for one lore clipping (opened from the office
// wall): masthead, a big condensed headline, a grayscale "photo" made from API
// images and the approved lore paragraph in two columns.
//
// A note from me: FNaF 1 told its story through newspaper clippings on the
// office wall. You could only read a few words at a time between the camera
// checks. Here you can open them and read the whole page, but the text is only
// the lore overview I wrote for the home page, nothing invented.
import ApiImage from '../common/ApiImage.jsx'
import Masthead from './Masthead.jsx'
import { CONDENSED, PAGE_BUTTON, PAPER, TYPEWRITER } from './newspaperStyles.js'

/** "Pictured: A, B and C." */
function captionFor(characters) {
  const names = characters.map((character) => character.displayName)
  if (names.length <= 1) return `Pictured: ${names.join('')}.`
  return `Pictured: ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`
}

/**
 * @param {{
 *   clipping: { headline: string, body: string },
 *   index: number,
 *   total: number,
 *   photo: object[],          // Main Cast characters for the photo
 *   loreHeading: string,
 *   loreSubheading: string,
 *   onPrevious: () => void,
 *   onNext: () => void,
 * }} props
 */
function NewspaperPage({ clipping, index, total, photo, loreHeading, loreSubheading, onPrevious, onNext }) {
  return (
    <article className={`${PAPER} p-4 sm:p-8`}>
      <Masthead line={`Late edition · Page ${index + 1} · Clipping ${index + 1} of ${total}`} />

      <h3 className={`mt-4 text-center text-4xl leading-none uppercase sm:text-6xl ${CONDENSED}`}>{clipping.headline}</h3>

      <div className="mt-5 grid gap-6 md:grid-cols-[1fr_12rem]">
        <div>
          {/* Grayscale "photo": API images, high contrast and some grain */}
          {photo.length > 0 && (
            <figure className="mb-4">
              <div className="relative flex items-end justify-center gap-1 overflow-hidden border-2 border-stone-900 bg-stone-700 p-2 contrast-125 grayscale">
                {photo.map((character) => (
                  <div key={character.id} className="w-1/5 min-w-16 flex-1">
                    <ApiImage path={character.img} alt="" aspect="portrait" fit="cover" />
                  </div>
                ))}
                <div aria-hidden="true" className="tv-static pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" />
              </div>
              <figcaption className={`mt-1 text-xs italic ${TYPEWRITER}`}>{captionFor(photo)}</figcaption>
            </figure>
          )}
          <p className={`text-[0.95rem] leading-relaxed md:columns-2 md:gap-6 ${TYPEWRITER}`}>{clipping.body}</p>
        </div>

        {/* Side column: the section titles and a little newspaper filler */}
        <aside className="border-t-2 border-stone-900 pt-3 md:border-t-0 md:border-l-2 md:pt-0 md:pl-4">
          <p className={`text-xs tracking-widest uppercase ${TYPEWRITER}`}>{loreSubheading}</p>
          <p className="mt-1 font-serif text-xl leading-tight font-bold">{loreHeading}</p>
          <p className={`mt-4 text-xs italic ${TYPEWRITER}`}>Continued on page 4.</p>
        </aside>
      </div>

      <nav aria-label="Newspaper pages" className="mt-6 flex items-center justify-between gap-3 border-t-2 border-stone-900 pt-4">
        <button type="button" onClick={onPrevious} className={PAGE_BUTTON}>
          ◀ Previous
        </button>
        <span className={`text-xs ${TYPEWRITER}`}>
          {index + 1} / {total}
        </span>
        <button type="button" onClick={onNext} className={PAGE_BUTTON}>
          Next ▶
        </button>
      </nav>
    </article>
  )
}

export default NewspaperPage
