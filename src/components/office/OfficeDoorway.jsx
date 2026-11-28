// One dark doorway of the office with the two animatronics waiting in it
// (API portraits via AnimatronicBust), cobwebs, the door light and the shutter.
// "back": higher, smaller and partly behind the door frame (peeking in);
// "front": lower and closer. The two never overlap.
// Each animatronic is a button that opens its personnel file (hover shines the
// flashlight on it); the door light is not needed, but a closed door means
// both are gone.
import AnimatronicBust from './AnimatronicBust.jsx'
import Cobweb from './Cobweb.jsx'
import OfficeObject from './OfficeObject.jsx'

// Boxes in percent of the doorway. The doorway is about 15 x 38 (width x height
// in scene-width units), so a 3:4 portrait w% wide is w * 0.52% of it tall:
// back 62% wide -> 32% tall (y 8-40), front 80% wide -> 42% tall (y 46-88).
// The back box sticks out 6% past the frame edge; overflow-hidden clips it
// (only the faded side of the portrait, never the face).
const SLOT_BOXES = {
  left: { back: { x: 44, y: 8, w: 62 }, front: { x: 10, y: 46, w: 80 } },
  right: { back: { x: -6, y: 8, w: 62 }, front: { x: 10, y: 46, w: 80 } },
}

/**
 * @param {{
 *   side: 'left' | 'right',
 *   occupants: Array<{
 *     name: string,
 *     slot: 'back' | 'front',
 *     character?: { img: string, displayName: string },
 *     eyes: Array<[number, number]>,
 *     present: boolean,     // standing in the doorway right now
 *   }>,
 *   lit: boolean,           // the door light is on
 *   closed: boolean,        // the metal door is down
 *   reducedMotion: boolean,
 *   onOpenFile?: (name: string) => void, // without it (the Door Duty game) the animatronics are not buttons
 * }} props
 */
function OfficeDoorway({ side, occupants, lit, closed, reducedMotion, onOpenFile }) {
  const position = side === 'left' ? 'left-[2%]' : 'right-[2%]'

  return (
    <div
      className={`absolute top-[12%] ${position} h-[68%] w-[15%] overflow-hidden border-[0.5cqw] border-[#2b2420] bg-black shadow-[inset_0_0_30px_rgb(0_0_0)]`}
    >
      {/* Door light: a weak, dirty yellow cone from above, over the whole doorway */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[radial-gradient(ellipse_90%_75%_at_50%_0%,rgb(240_215_150/0.45),rgb(200_170_100/0.1)_65%,transparent_85%)] transition-opacity duration-200 ${
          lit ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {occupants.map(({ name, slot, character, eyes, present }) => {
        if (!character) return null
        const box = SLOT_BOXES[side][slot]
        // Fades out when leaving and back in when returning
        const bust = (
          <span className={`block transition-opacity duration-700 ${present ? 'opacity-100' : 'opacity-0'}`}>
            <AnimatronicBust
              character={character}
              eyes={eyes}
              eyesVisible={present && !lit && !closed}
              darkness={lit ? 'brightness-90' : 'brightness-[0.22]'}
            />
          </span>
        )
        if (!onOpenFile) {
          return (
            <span
              key={name}
              aria-hidden="true"
              className="pointer-events-none absolute z-35 block"
              style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%` }}
            >
              {bust}
            </span>
          )
        }
        return (
          <OfficeObject
            key={name}
            label={character.displayName}
            ariaLabel={`${character.displayName} is at the ${side} door. Open the personnel file.`}
            onClick={() => onOpenFile(name)}
            box={box}
            outlined={false}
            inactive={!present || closed}
          >
            {bust}
          </OfficeObject>
        )
      })}

      <Cobweb className="top-0 left-0 size-[38%]" flip={side === 'right'} />

      {/* Metal shutter: slides down when the door closes (instant with reduced motion).
          z-36 keeps it above the animatronic buttons (z-35). */}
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
