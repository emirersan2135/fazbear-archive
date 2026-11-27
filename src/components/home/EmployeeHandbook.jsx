// The employee handbook from the office desk: the intro (in a PixelDialog),
// "Series at a glance" with live API numbers, and the wiki navigation.
import PixelDialog from '../common/PixelDialog.jsx'
import SeriesInfobox from './SeriesInfobox.jsx'
import WikiNavigation from './WikiNavigation.jsx'

/**
 * @param {{
 *   heading: string,
 *   pages: string[],
 *   infobox: { facts: object[], counts: object[], games: object[], gamesLoading: boolean },
 *   wikiNavigation: object[],
 *   onLore: () => void,
 * }} props
 */
function EmployeeHandbook({ heading, pages, infobox, wikiNavigation, onLore }) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-5 font-pixel text-xs leading-relaxed text-spotlight sm:text-sm">{heading}</h3>
        <PixelDialog pages={pages} speaker="HANDBOOK" msPerChar={12} textClassName="text-xl sm:text-2xl" />
      </div>
      <SeriesInfobox {...infobox} />
      <WikiNavigation items={wikiNavigation} onLore={onLore} />
    </div>
  )
}

export default EmployeeHandbook
