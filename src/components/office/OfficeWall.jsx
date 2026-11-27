// Back wall of the office: the torn, crooked "CELEBRATE!" poster with Freddy,
// Bonnie and Chica (API images), faded children's crayon drawings, the three
// newspaper clippings and the HELP WANTED ad. The clippings and the ad are buttons.
import ApiImage from '../common/ApiImage.jsx'
import OfficeObject from './OfficeObject.jsx'

// Crayon drawings: position + a tiny SVG doodle each (purely decorative).
const DRAWINGS = [
  { x: 31.5, y: 9, rotate: '-rotate-6', doodle: 'sun' },
  { x: 62.5, y: 8, rotate: 'rotate-3', doodle: 'balloon' },
  { x: 32, y: 27, rotate: 'rotate-2', doodle: 'friends' },
  { x: 62, y: 26, rotate: '-rotate-3', doodle: 'cake' },
]

function Doodle({ type }) {
  // Crayon colors, thick round strokes, like a child's drawing (faded by the parent).
  const common = { fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="size-full">
      {type === 'sun' && (
        <>
          <circle cx="20" cy="18" r="7" stroke="#f59e0b" {...common} />
          <path d="M20 4v5M20 27v5M6 18h5M29 18h5M10 8l3 3M30 8l-3 3" stroke="#f59e0b" {...common} />
          <path d="M6 36h28" stroke="#22c55e" {...common} />
        </>
      )}
      {type === 'balloon' && (
        <>
          <circle cx="24" cy="12" r="6" stroke="#ef4444" {...common} />
          <path d="M24 18q-3 6 0 10" stroke="#57534e" strokeWidth="1.5" fill="none" />
          <circle cx="14" cy="22" r="3" stroke="#3b82f6" {...common} />
          <path d="M14 25v8M10 29h8M14 33l-3 4M14 33l3 4" stroke="#3b82f6" {...common} />
        </>
      )}
      {type === 'friends' && (
        <>
          <circle cx="12" cy="14" r="5" stroke="#a16207" {...common} />
          <circle cx="28" cy="14" r="5" stroke="#7c3aed" {...common} />
          <path d="M12 19v10M28 19v10M6 24h28" stroke="#ec4899" {...common} />
        </>
      )}
      {type === 'cake' && (
        <>
          <rect x="10" y="20" width="20" height="12" stroke="#ec4899" {...common} />
          <path d="M20 20v-6" stroke="#f59e0b" {...common} />
          <path d="M20 10q2 2 0 4" stroke="#ef4444" {...common} />
        </>
      )}
    </svg>
  )
}

// The three clippings on the wall (left of the poster).
const CLIPPING_BOXES = [
  { x: 23.5, y: 9, w: 6, h: 10, rotate: '-rotate-3' },
  { x: 24.5, y: 21, w: 6, h: 10, rotate: 'rotate-2' },
  { x: 23, y: 33, w: 6, h: 10, rotate: '-rotate-2' },
]

/**
 * @param {{
 *   band: { freddy?: object, bonnie?: object, chica?: object },
 *   onOpenClipping: (index: number) => void,
 *   onOpenHelpWanted: () => void,
 * }} props
 */
function OfficeWall({ band, onOpenClipping, onOpenHelpWanted }) {
  const posterBand = [band.freddy, band.bonnie, band.chica]

  return (
    <>
      {/* CELEBRATE! poster: below the lamp (the whole word stays readable),
          crooked, with a torn bottom-right corner and a strip of tape */}
      <div className="absolute top-[8%] left-[40%] z-10 h-[30%] w-[20%] -rotate-3 drop-shadow-[0.4cqw_0.6cqw_0.6cqw_rgb(0_0_0/0.8)]">
        <div className="relative size-full border-[0.35cqw] border-[#0b1f4d] bg-[linear-gradient(180deg,#1b3272,#11234f)] p-[0.6cqw] [clip-path:polygon(0_0,100%_0,100%_72%,94%_78%,97%_84%,88%_90%,91%_96%,82%_100%,0_100%)]">
          <p className="text-center font-pixel text-[1.25cqw] leading-none text-yellow-300 [text-shadow:0.15cqw_0.15cqw_0_#b91c1c]">
            CELEBRATE!
          </p>
          <div className="mt-[0.6cqw] grid grid-cols-3 gap-[0.3cqw]">
            {posterBand.map((character, index) => (
              <div key={character?.id ?? index} className="overflow-hidden bg-[#0b1f4d]">
                {character && <ApiImage path={character.img} alt="" aspect="portrait" fit="cover" />}
              </div>
            ))}
          </div>
          {/* Faded, water-damaged paper */}
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_20%_85%,rgb(120_100_60/0.35),transparent),linear-gradient(180deg,transparent_60%,rgb(40_30_15/0.35))]" />
        </div>
        <span className="absolute -top-[0.6cqw] left-[38%] h-[1.4cqw] w-[24%] rotate-6 bg-stone-300/40" />
      </div>

      {/* Crayon drawings */}
      {DRAWINGS.map((drawing) => (
        <div
          key={drawing.doodle}
          aria-hidden="true"
          className={`absolute z-10 h-[10%] w-[5.5%] ${drawing.rotate} bg-[linear-gradient(160deg,#cdbd8c,#a8965f)] p-[0.3cqw] shadow-[0.2cqw_0.3cqw_0.5cqw_rgb(0_0_0/0.6)]`}
          style={{ left: `${drawing.x}%`, top: `${drawing.y}%` }}
        >
          {/* Old, yellowed paper with faded crayon */}
          <span className="block size-full opacity-55 saturate-50">
            <Doodle type={drawing.doodle} />
          </span>
        </div>
      ))}

      {/* Newspaper clippings (buttons) */}
      {CLIPPING_BOXES.map((box, index) => (
        <OfficeObject
          key={`${box.x}-${box.y}`}
          label="Newspaper"
          ariaLabel={`Read newspaper clipping ${index + 1} of ${CLIPPING_BOXES.length}`}
          onClick={() => onOpenClipping(index)}
          box={box}
          rotate={box.rotate}
        >
          <span className="flex size-full flex-col gap-[0.35cqw] bg-[linear-gradient(160deg,#e9dcb5,#cdb985)] p-[0.5cqw] shadow-[0.2cqw_0.3cqw_0.5cqw_rgb(0_0_0/0.6)]">
            <span className="h-[0.6cqw] w-full bg-stone-800/80" />
            <span className="h-[2.2cqw] w-full bg-stone-500/70" />
            <span className="h-[0.3cqw] w-4/5 bg-stone-700/50" />
            <span className="h-[0.3cqw] w-full bg-stone-700/50" />
            <span className="h-[0.3cqw] w-3/5 bg-stone-700/50" />
          </span>
        </OfficeObject>
      ))}

      {/* HELP WANTED ad (button) */}
      <OfficeObject
        label="Help wanted"
        ariaLabel="Read the HELP WANTED ad"
        onClick={onOpenHelpWanted}
        box={{ x: 69.5, y: 12, w: 7, h: 12 }}
        rotate="rotate-2"
      >
        <span className="flex size-full flex-col items-center justify-center gap-[0.3cqw] border-[0.2cqw] border-double border-stone-800 bg-[linear-gradient(160deg,#efe3c2,#d9c79a)] p-[0.4cqw] shadow-[0.2cqw_0.3cqw_0.5cqw_rgb(0_0_0/0.6)]">
          <span className="font-serif text-[0.95cqw] leading-none font-black text-stone-900">HELP</span>
          <span className="font-serif text-[0.95cqw] leading-none font-black text-stone-900">WANTED</span>
          <span className="h-[0.25cqw] w-4/5 bg-stone-700/60" />
          <span className="h-[0.25cqw] w-3/5 bg-stone-700/60" />
        </span>
      </OfficeObject>
    </>
  )
}

export default OfficeWall
