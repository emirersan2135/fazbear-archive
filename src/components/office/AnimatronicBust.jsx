// An animatronic in the office: its API portrait with softly faded edges (so
// the square image edges never show, but the whole face stays visible),
// glowing eyes, and a flashlight while the mouse is over it (the beam follows
// the pointer) or while it has keyboard focus (centered on the face, plus an
// oval focus marker). Only the LIGHT changes: no scaling, no box around it.
//
// The flashlight: a brighter, warmer copy of the same image is shown only
// inside a soft circle at --beam-x / --beam-y, plus FlashlightBeam's warm glow.
// Outside the beam the character keeps its normal brightness.
// Must be placed inside an OfficeObject (the `group`). Touch screens have no
// hover, so there a tap simply opens the file.
import ApiImage from '../common/ApiImage.jsx'
import FlashlightBeam from '../defense/FlashlightBeam.jsx'
import GlowingEyes from './GlowingEyes.jsx'

// Edge fades (combined with mask-composite: intersect): the sides and the top
// fade only in their outer strip, the bottom fades from the chest down.
// Face, ears and hat stay fully inside the visible area.
const SOFT_EDGES = 'mask-x-from-80% mask-t-from-96% mask-b-from-68%'
// Shown on hover (only on devices that can hover) and on keyboard focus.
// 150 ms fade; the global reduced-motion rule makes it instant.
// group-active: on touch screens the flashlight shines while the finger is down.
const LIT_ONLY = 'opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100'
// The beam circle that reveals the brighter copy, following the CSS variables.
const BEAM_SHAPE =
  'mask-[radial-gradient(circle_at_var(--beam-x,50%)_var(--beam-y,40%),black_0,black_22%,transparent_48%)]'

// The beam follows the pointer: only two CSS variables change, no re-render.
function moveBeam(event) {
  const box = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--beam-x', `${((event.clientX - box.left) / box.width) * 100}%`)
  event.currentTarget.style.setProperty('--beam-y', `${((event.clientY - box.top) / box.height) * 100}%`)
}
// Back to the default (the face), e.g. for keyboard focus later.
function centerBeam(event) {
  event.currentTarget.style.removeProperty('--beam-x')
  event.currentTarget.style.removeProperty('--beam-y')
}

/**
 * @param {{
 *   character: { img: string },
 *   eyes: Array<[number, number]>,
 *   eyesVisible: boolean,
 *   darkness: string,   // idle brightness class, e.g. "brightness-90"
 * }} props
 */
function AnimatronicBust({ character, eyes, eyesVisible, darkness }) {
  return (
    <span onPointerMove={moveBeam} onPointerLeave={centerBeam} className="relative block [--beam-y:40%]">
      {/* Everything is inside the soft edge mask, so even the beam never shows a rectangle. */}
      <span className={`relative block ${SOFT_EDGES}`}>
        <ApiImage path={character.img} alt="" aspect="portrait" fit="cover" imgClassName={darkness} />

        {/* Inside the beam: the same image, much brighter and a bit warmer */}
        <span aria-hidden="true" className={`absolute inset-0 ${LIT_ONLY} ${BEAM_SHAPE}`}>
          <ApiImage
            path={character.img}
            alt=""
            aspect="none"
            className="size-full"
            fit="cover"
            imgClassName="brightness-160 saturate-125 contrast-110 sepia-20"
          />
        </span>
        <FlashlightBeam vignette={false} className={LIT_ONLY} />

        <GlowingEyes eyes={eyes} visible={eyesVisible} />
      </span>

      {/* Keyboard focus: an oval around the face instead of a rectangle */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[6%] left-[14%] h-[62%] w-[72%] rounded-[50%] border-[0.25cqw] border-monitor opacity-0 group-focus-visible:opacity-100"
      />
    </span>
  )
}

export default AnimatronicBust
