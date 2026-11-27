// One dark doorway of the office with its animatronic (the API portrait as a
// bust that fades into the darkness), cobwebs, the door light and the shutter.
// The animatronic is a glowing button that opens its personnel file; it does
// not need the light to be on, but a closed door means it is gone.
import ApiImage from '../common/ApiImage.jsx'
import Cobweb from './Cobweb.jsx'
import GlowingEyes from './GlowingEyes.jsx'
import OfficeObject from './OfficeObject.jsx'

/**
 * @param {{
 *   side: 'left' | 'right',
 *   character?: { img: string, displayName: string },
 *   eyes: Array<[number, number]>,
 *   present: boolean,     // the animatronic is standing in the doorway
 *   lit: boolean,         // the door light is on
 *   closed: boolean,      // the metal door is down
 *   reducedMotion: boolean,
 *   onOpenFile: () => void,
 * }} props
 */
function OfficeDoorway({ side, character, eyes, present, lit, closed, reducedMotion, onOpenFile }) {
  const position = side === 'left' ? 'left-[2%]' : 'right-[2%]'

  return (
    <div
      className={`absolute top-[12%] ${position} h-[68%] w-[15%] overflow-hidden border-[0.5cqw] border-[#2b2420] bg-black shadow-[inset_0_0_30px_rgb(0_0_0)]`}
    >
      {/* Door light: a weak, dirty yellow cone from above */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgb(240_215_150/0.45),rgb(200_170_100/0.1)_60%,transparent_80%)] transition-opacity duration-200 ${
          lit ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {character && (
        <OfficeObject
          label={character.displayName}
          ariaLabel={`${character.displayName} is in the ${side} doorway. Open the personnel file.`}
          onClick={onOpenFile}
          box={{ x: 4, y: 18, w: 92 }}
          glow="spotlight"
          inactive={!present || closed}
        >
          <span className={`block transition-opacity duration-700 ${present ? 'opacity-100' : 'opacity-0'}`}>
            {/* The bust fades into darkness at the bottom (CSS mask) */}
            <span className="relative block mask-[linear-gradient(to_bottom,black_55%,transparent_95%)]">
              <ApiImage
                path={character.img}
                alt=""
                aspect="portrait"
                fit="cover"
                imgClassName={`transition-[filter] duration-200 ${lit ? 'brightness-90' : 'brightness-[0.22]'}`}
              />
              <GlowingEyes eyes={eyes} visible={present && !lit && !closed} />
            </span>
          </span>
        </OfficeObject>
      )}

      <Cobweb className="top-0 left-0 size-[38%]" flip={side === 'right'} />

      {/* Metal shutter: slides down when the door closes (instant with reduced motion).
          z-36 keeps it above the animatronic button (z-35). */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-36 bg-[repeating-linear-gradient(to_bottom,#3f4144_0,#5d6064_0.4cqw,#35373a_0.9cqw)] shadow-[inset_0_-1cqw_1.5cqw_rgb(0_0_0/0.7)] ${
          reducedMotion ? '' : 'transition-transform duration-500 ease-in'
        } ${closed ? 'translate-y-0' : '-translate-y-full'}`}
      >
        {/* Rust and dirt on the shutter */}
        <span className="absolute inset-0 bg-[radial-gradient(ellipse_30%_20%_at_30%_70%,rgb(110_60_20/0.35),transparent),radial-gradient(ellipse_25%_15%_at_70%_30%,rgb(90_50_20/0.3),transparent)]" />
        <span className="absolute inset-x-[10%] bottom-[4%] h-[3%] rounded-sm bg-[#2f3135]" />
      </div>
    </div>
  )
}

export default OfficeDoorway
