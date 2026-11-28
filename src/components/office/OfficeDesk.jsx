// The desk in front of the guard: CRT monitors with tangled cables, the
// spinning desk fan, soda cups (one tipped over), crumpled papers, the pink
// contract, the phone and the employee handbook. The contract, phone, a
// monitor and the handbook are buttons. Everything here is drawn IN FRONT of
// Freddy and Bonnie (z-15): they stand behind the desk.
import OfficeObject from './OfficeObject.jsx'

/** Old CRT monitor: a boxy screen with a green glow (and static when it is "on"). */
function CrtMonitor({ label }) {
  return (
    <span className="flex size-full flex-col rounded-[0.6cqw] border-[0.4cqw] border-[#3b3631] bg-[#2a2622] p-[0.6cqw] shadow-[0_0.6cqw_1cqw_rgb(0_0_0/0.7)]">
      <span className="tv-static relative flex flex-1 items-center justify-center rounded-[0.8cqw] bg-[#0d2a17] shadow-[inset_0_0_1.2cqw_rgb(91_240_138/0.35)]">
        <span className="scanlines absolute inset-0" />
        {label && <span className="relative font-pixel text-[0.9cqw] text-monitor">{label}</span>}
      </span>
      <span className="mx-auto mt-[0.4cqw] h-[0.6cqw] w-1/3 rounded-sm bg-[#1a1613]" />
    </span>
  )
}

// Crumpled papers on the desk and the floor: [x, y, size] in percent.
const CRUMPLED_PAPERS = [
  [77.5, 80, 2.2],
  [60, 90, 1.8],
  [33, 92, 2],
  [52, 86, 1.5],
  [74, 91, 1.7],
  [26.5, 90, 1.4],
  [9, 88, 2.4],
  [88, 86, 2],
]

// Striped soda cups; the second one has tipped over.
const SODA_CUPS = [
  { x: 50.5, y: 64, tipped: false },
  { x: 65.5, y: 83, tipped: true },
]

/** Striped soda cup with a straw (the straw is a separate element so the cup's clip-path does not cut it). */
function SodaCup({ x, y, tipped }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute z-20 h-[11%] w-[2.6%] ${tipped ? 'origin-bottom rotate-[80deg]' : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <span className="absolute -top-[45%] left-[55%] h-[55%] w-[12%] rotate-12 bg-stone-300" />
      <span className="absolute inset-0 [clip-path:polygon(0_0,100%_0,85%_100%,15%_100%)] bg-[repeating-linear-gradient(90deg,#9f2a2a_0,#9f2a2a_0.4cqw,#d6d3d1_0.4cqw,#d6d3d1_0.8cqw)]" />
      {tipped && <span className="absolute top-[40%] -left-[160%] h-[25%] w-[170%] rounded-full bg-[#3b1d12]/70" />}
    </span>
  )
}

/** Metal desk fan; the blades spin slowly (never with reduced motion). */
function DeskFan() {
  return (
    <svg viewBox="0 0 60 70" aria-hidden="true" className="absolute top-[57%] left-[41.5%] z-20 h-[20%] w-[7%]">
      <circle cx="30" cy="28" r="24" fill="#1f1d1b" stroke="#6b6e73" strokeWidth="2.5" />
      <g className="origin-[30px_28px] motion-safe:animate-spin motion-safe:[animation-duration:2.5s]">
        <path d="M30 28C30 14 38 8 42 12C46 16 38 24 30 28Z" fill="#8a8e94" />
        <path d="M30 28C42 34 44 44 38 46C32 48 28 38 30 28Z" fill="#8a8e94" />
        <path d="M30 28C18 32 10 26 12 20C14 14 24 18 30 28Z" fill="#8a8e94" />
      </g>
      <circle cx="30" cy="28" r="4" fill="#4a4d52" />
      {/* Guard grille */}
      <path d="M6 28h48M30 4v48M13 11l34 34M47 11L13 45" stroke="#6b6e73" strokeWidth="0.8" opacity="0.5" />
      <path d="M26 52h8l4 14H22z" fill="#4a4d52" />
    </svg>
  )
}

/**
 * @param {{
 *   onOpenContract: () => void,
 *   onOpenPhone: () => void,
 *   onOpenMonitor: () => void,
 *   onOpenHandbook: () => void,
 * }} props
 */
function OfficeDesk({ onOpenContract, onOpenPhone, onOpenMonitor, onOpenHandbook }) {
  return (
    <>
      {/* The desk top (a trapezoid seen from the chair) */}
      <div
        aria-hidden="true"
        className="absolute top-[72%] left-[16%] z-16 h-[28%] w-[68%] bg-[linear-gradient(180deg,#4a3b2e,#2e241b_40%,#1a140f)] [clip-path:polygon(5%_0,95%_0,100%_100%,0_100%)]"
      />
      <div aria-hidden="true" className="absolute top-[72%] left-[19.4%] z-16 h-[0.6%] w-[61.2%] bg-[#6b543f]" />

      {/* Decorative second monitor */}
      <div aria-hidden="true" className="absolute top-[58%] left-[56%] z-20 h-[20%] w-[10%]">
        <CrtMonitor />
      </div>

      {/* Monitor cables, tangled over the desk edge. viewBox 160x90 = the 16:9 scene. */}
      <svg
        viewBox="0 0 160 90"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-17 size-full"
        fill="none"
        stroke="#0b0a09"
        strokeWidth="0.55"
        strokeLinecap="round"
      >
        <path d="M53 70C50 74 46 70 43 74C41 77 44 80 40 84C38 87 39 89 37 90" />
        <path d="M55 70C57 75 52 78 55 81C58 84 52 87 54 90" />
        <path d="M96 70C99 74 103 72 104 76C105 79 101 82 104 86" />
        <path d="M58 72C70 76 80 70 90 74" />
      </svg>

      {SODA_CUPS.map((cup) => (
        <SodaCup key={cup.x} {...cup} />
      ))}

      {/* Crumpled papers */}
      {CRUMPLED_PAPERS.map(([x, y, size]) => (
        <span
          key={`${x}-${y}`}
          aria-hidden="true"
          className="absolute z-20 rounded-[40%_60%_55%_45%] bg-[radial-gradient(circle_at_35%_35%,#d6d3d1,#78716c)] shadow-[0.2cqw_0.3cqw_0.4cqw_rgb(0_0_0/0.6)]"
          style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, height: `${size * 1.6}%` }}
        />
      ))}

      <DeskFan />

      {/* Buttons on the desk */}
      <OfficeObject
        label="Camera monitor"
        ariaLabel="Open the camera map"
        onClick={onOpenMonitor}
        box={{ x: 27, y: 57, w: 12, h: 21 }}
      >
        <CrtMonitor label="MAP" />
      </OfficeObject>

      <OfficeObject
        label="Handbook"
        ariaLabel="Read the employee handbook"
        onClick={onOpenHandbook}
        box={{ x: 20.5, y: 74, w: 5.5, h: 14 }}
        rotate="-rotate-6"
        tooltipBelow
      >
        <span className="relative flex size-full flex-col gap-[0.35cqw] rounded-sm bg-[#7c5a3a] p-[0.5cqw] shadow-[0.2cqw_0.3cqw_0.5cqw_rgb(0_0_0/0.7)]">
          <span className="absolute -top-[0.5cqw] left-1/2 h-[1cqw] w-1/2 -translate-x-1/2 rounded-sm bg-stone-400" />
          <span className="mt-[0.6cqw] flex flex-1 flex-col gap-[0.3cqw] bg-stone-100 p-[0.4cqw]">
            <span className="h-[0.35cqw] w-full bg-stone-700/60" />
            <span className="h-[0.3cqw] w-4/5 bg-stone-500/60" />
            <span className="h-[0.3cqw] w-full bg-stone-500/60" />
          </span>
        </span>
      </OfficeObject>

      <OfficeObject
        label="Contract"
        ariaLabel="Open the night shift contract"
        onClick={onOpenContract}
        box={{ x: 40, y: 82, w: 10, h: 12 }}
        rotate="rotate-3"
        tooltipBelow
      >
        <span className="flex size-full flex-col gap-[0.35cqw] border-[0.15cqw] border-pink-400 bg-[linear-gradient(135deg,#fbcfe8,#f9a8d4)] p-[0.5cqw] shadow-[0.2cqw_0.3cqw_0.5cqw_rgb(0_0_0/0.6)]">
          <span className="h-[0.4cqw] w-1/2 bg-pink-900/50" />
          <span className="h-[0.3cqw] w-full bg-pink-900/30" />
          <span className="mt-auto h-[0.25cqw] w-3/5 self-end bg-pink-900/50" />
        </span>
      </OfficeObject>

      <OfficeObject
        label="Phone"
        ariaLabel="Play the recorded phone call"
        onClick={onOpenPhone}
        box={{ x: 68, y: 72, w: 8, h: 11 }}
        tooltipBelow
      >
        <svg viewBox="0 0 80 50" aria-hidden="true" className="size-full drop-shadow-[0_0.3cqw_0.4cqw_rgb(0_0_0/0.7)]">
          <path d="M8 44L16 20h48l8 24z" fill="#1f1d1b" stroke="#3a3029" strokeWidth="2" />
          <rect x="30" y="26" width="20" height="12" rx="2" fill="#2a2622" />
          <circle cx="40" cy="32" r="3" fill="#ef4444" />
          <path d="M6 16C6 8 74 8 74 16L70 20H58L56 14H24L22 20H10z" fill="#2a2622" stroke="#3a3029" strokeWidth="2" />
        </svg>
      </OfficeObject>
    </>
  )
}

export default OfficeDesk
