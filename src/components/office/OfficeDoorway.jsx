// One dark doorway of the office with its animatronic (a bust that fades into
// the darkness), cobwebs, the door light and the metal shutter.
import ApiImage from '../common/ApiImage.jsx'
import GlowingEyes from './GlowingEyes.jsx'

/** Cobweb in a corner, drawn with a few SVG lines. */
function Cobweb({ flip = false }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 size-[38%] text-stone-400/40 ${flip ? 'right-0 -scale-x-100' : 'left-0'}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
    >
      <path d="M0 0L40 4M0 0L30 22M0 0L6 40M0 0L20 34" />
      <path d="M8 1Q7 6 2 8M18 2Q16 12 4 18M28 3Q24 18 5 30" />
    </svg>
  )
}

/**
 * @param {{
 *   side: 'left' | 'right',
 *   character?: { img: string, displayName: string },
 *   eyes: Array<[number, number]>,
 *   present: boolean,     // the animatronic is standing in the doorway
 *   lit: boolean,         // the door light is on
 *   closed: boolean,      // the metal door is down
 *   reducedMotion: boolean,
 * }} props
 */
function OfficeDoorway({ side, character, eyes, present, lit, closed, reducedMotion }) {
  const position = side === 'left' ? 'left-[2%]' : 'right-[2%]'

  return (
    <div
      className={`absolute top-[12%] ${position} h-[68%] w-[15%] overflow-hidden border-[0.5cqw] border-[#2b2420] bg-black shadow-[inset_0_0_30px_rgb(0_0_0)]`}
    >
      {/* Door light: a warm cone from above */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgb(255_230_170/0.55),rgb(255_200_120/0.12)_60%,transparent_80%)] transition-opacity duration-200 ${
          lit ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {character && (
        <div
          className={`absolute top-[18%] left-1/2 w-[92%] -translate-x-1/2 transition-opacity duration-700 ${
            present ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* The bust fades into darkness at the bottom (CSS mask) */}
          <div className="relative mask-[linear-gradient(to_bottom,black_55%,transparent_95%)]">
            <ApiImage
              path={character.img}
              alt={present ? `${character.displayName} in the ${side} doorway` : ''}
              aspect="portrait"
              fit="cover"
              imgClassName={`transition-[filter] duration-200 ${lit ? 'brightness-100' : 'brightness-[0.12]'}`}
            />
            <GlowingEyes eyes={eyes} visible={present && !lit && !closed} />
          </div>
        </div>
      )}

      <Cobweb flip={side === 'right'} />

      {/* Metal shutter: slides down when the door closes (instant with reduced motion) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[repeating-linear-gradient(to_bottom,#5b5e63_0,#8a8e94_0.4cqw,#4a4d52_0.9cqw)] shadow-[inset_0_-1cqw_1.5cqw_rgb(0_0_0/0.6)] ${
          reducedMotion ? '' : 'transition-transform duration-500 ease-in'
        } ${closed ? 'translate-y-0' : '-translate-y-full'}`}
      >
        <span className="absolute inset-x-[10%] bottom-[4%] h-[3%] rounded-sm bg-[#2f3135]" />
      </div>
    </div>
  )
}

export default OfficeDoorway
