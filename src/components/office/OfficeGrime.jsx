// Dirt and mess on top of the office walls: water stains, dirt streaks,
// scratches, cobwebs in the ceiling corners and tangled cables hanging from
// the ceiling (the monitor cables are part of OfficeDesk, above the desk). Purely decorative (aria-hidden,
// no pointer events), drawn with gradients and one SVG.
import Cobweb from './Cobweb.jsx'

// Water stains on the ceiling corners: a soft brown ring plus a darker middle
// (percent of the scene). None in the middle of the room, where they looked
// like leftover shapes behind the desk.
const STAINS = [
  { x: 8, y: 2, w: 14, h: 12 },
  { x: 77, y: 4, w: 11, h: 14 },
]
// Dirt streaks running down from the ceiling.
const STREAKS = [
  { x: 21, h: 26 },
  { x: 37.5, h: 18 },
  { x: 66, h: 30 },
  { x: 79.5, h: 22 },
  { x: 88, h: 16 },
]

function OfficeGrime() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]">
      {STAINS.map((stain) => (
        <span
          key={`${stain.x}-${stain.y}`}
          className="absolute rounded-[45%_55%_50%_50%] bg-[radial-gradient(ellipse,rgb(70_55_25/0.25)_0%,rgb(70_55_25/0.1)_50%,rgb(95_75_35/0.35)_62%,transparent_72%)]"
          style={{ left: `${stain.x}%`, top: `${stain.y}%`, width: `${stain.w}%`, height: `${stain.h}%` }}
        />
      ))}
      {STREAKS.map((streak) => (
        <span
          key={streak.x}
          className="absolute top-0 w-[0.5%] bg-[linear-gradient(180deg,rgb(35_25_12/0.6),rgb(35_25_12/0.25)_60%,transparent)]"
          style={{ left: `${streak.x}%`, height: `${streak.h}%` }}
        />
      ))}

      {/* Scratches, cables and cobwebs. viewBox 160x90 = the 16:9 scene, stretched to fit. */}
      <svg viewBox="0 0 160 90" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
        {/* Scratches on the walls */}
        <g stroke="rgb(214 211 209 / 0.12)" strokeWidth="0.2" strokeLinecap="round">
          <path d="M40 46l6-2M41 47l5-1.6M118 50l5 2M119 49l4 1.6" />
          <path d="M100 20l3 6M101 19.5l2.6 5.5M52 12l-2 4" />
        </g>
        {/* Cables hanging from the ceiling, sagging in loops */}
        <g stroke="#0a0908" strokeWidth="0.45" strokeLinecap="round">
          <path d="M58 0C58 8 64 9 66 4" />
          <path d="M60 0C61 11 70 12 72 0" />
          <path d="M96 0C95 6 100 12 104 6C106 3 107 1 108 0" />
          <path d="M30 0C31 5 36 6 38 0" />
        </g>
      </svg>

      {/* Cobwebs in the ceiling corners and above the poster */}
      <Cobweb className="top-0 left-0 size-[9%]" />
      <Cobweb className="top-0 right-0 size-[9%]" flip />
      <Cobweb className="top-0 left-[60%] size-[5%]" flip />
    </div>
  )
}

export default OfficeGrime
