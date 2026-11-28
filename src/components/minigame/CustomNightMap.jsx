// Small schematic map for Custom Night: the Show Stage on top, the West and
// East Hall with their corners, and the two office doors next to the office.
// Each animatronic is a small token with its API image on its current step.
import ApiImage from '../common/ApiImage.jsx'
import { sideOf } from '../../utils/customNight.js'

const CELL = 'relative flex min-h-12 flex-wrap items-center justify-center gap-1 border-2 border-stage-600 bg-stage-900 p-1'
const LABEL = 'absolute top-0.5 left-1 font-pixel text-[7px] leading-none text-stone-500'

/** @param {{ picks: Array<{ name: string, displayName: string }>, positions: number[], castByName: Map<string, object> }} props */
function CustomNightMap({ picks, positions, castByName }) {
  // Tokens of the animatronics on `step` (and on `side`, except on the stage).
  function tokens(step, side) {
    return picks.map((pick, slot) => {
      if (positions[slot] !== step || (side && sideOf(slot) !== side)) return null
      const character = castByName.get(pick.name)
      return (
        <span key={slot} title={pick.displayName} className="relative mt-2 size-9 overflow-hidden rounded-full border-2 border-spotlight bg-black">
          {character && <ApiImage path={character.img} alt={pick.displayName} aspect="none" fit="cover" className="size-full" />}
        </span>
      )
    })
  }

  return (
    <div className="grid w-full max-w-sm grid-cols-3 gap-1" aria-label="Map of the pizzeria" role="group">
      <div className={`col-span-3 ${CELL}`}>
        <span className={LABEL}>SHOW STAGE</span>
        {tokens(0)}
      </div>
      <div className={CELL}>
        <span className={LABEL}>W. HALL</span>
        {tokens(1, 'west')}
      </div>
      <div />
      <div className={CELL}>
        <span className={LABEL}>E. HALL</span>
        {tokens(1, 'east')}
      </div>
      <div className={CELL}>
        <span className={LABEL}>W. CORNER</span>
        {tokens(2, 'west')}
      </div>
      <div />
      <div className={CELL}>
        <span className={LABEL}>E. CORNER</span>
        {tokens(2, 'east')}
      </div>
      <div className={`${CELL} border-alarm/60`}>
        <span className={LABEL}>LEFT DOOR</span>
        {tokens(3, 'west')}
      </div>
      <div className={`${CELL} border-monitor/60`}>
        <span className="font-pixel text-[8px] text-monitor">OFFICE</span>
      </div>
      <div className={`${CELL} border-alarm/60`}>
        <span className={LABEL}>RIGHT DOOR</span>
        {tokens(3, 'east')}
      </div>
    </div>
  )
}

export default CustomNightMap
