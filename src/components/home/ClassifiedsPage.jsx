// The newspaper's classifieds page with the HELP WANTED ad (opened from the
// office wall). Its button leads to the night shift contract.
//
// A note from me: the first game begins with a help-wanted ad like this one,
// looking for a night security guard at Freddy Fazbear's Pizza. Answering it is
// how every night shift starts, so here it leads straight to the contract.
import Masthead from './Masthead.jsx'
import { CONDENSED, PAGE_BUTTON, PAPER, TYPEWRITER } from './newspaperStyles.js'

/**
 * @param {{
 *   ad: { title: string, employer: string, position: string, hours: string, duties: string },
 *   onSign: () => void,
 * }} props
 */
function ClassifiedsPage({ ad, onSign }) {
  return (
    <article className={`${PAPER} p-4 sm:p-8`}>
      <Masthead line="Late edition · Classifieds" />
      <p className={`mt-4 text-center text-3xl uppercase sm:text-4xl ${CONDENSED}`}>Classifieds</p>

      <div className="mx-auto mt-5 max-w-md border-4 border-double border-stone-900 p-5 text-center">
        <h3 className={`text-5xl leading-none tracking-wide ${CONDENSED}`}>{ad.title}</h3>
        <p className="mt-3 font-serif text-xl font-bold">{ad.employer}</p>
        <p className={`mt-1 ${TYPEWRITER}`}>{ad.position}</p>
        <p className={TYPEWRITER}>{ad.hours}</p>
        <p className={`mt-3 text-sm ${TYPEWRITER}`}>{ad.duties}</p>
        <button type="button" onClick={onSign} className={`mt-5 ${PAGE_BUTTON}`}>
          Sign the night shift contract
        </button>
      </div>
    </article>
  )
}

export default ClassifiedsPage
