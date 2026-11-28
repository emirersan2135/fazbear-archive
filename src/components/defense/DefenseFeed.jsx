// The character's "camera feed" on the detail page, together with its defense
// detail (mask, flashlight or music box), the controls and the caption.
// Each effect is one timeline of named steps (useTimedSequence); the current
// step decides what every layer shows. All timers are cleared on unmount.
import { useEffect } from 'react'
import ApiImage from '../common/ApiImage.jsx'
import DefenseButton from './DefenseButton.jsx'
import MusicBoxControl from './MusicBoxControl.jsx'
import MaskOverlay from './MaskOverlay.jsx'
import FlashlightOverlay from './FlashlightOverlay.jsx'
import { getDefenseForCharacter } from '../../utils/defenses.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { playMusicBoxArpeggio, playWindTick } from '../../utils/sound.js'
import { useSound } from '../../context/SoundContext.jsx'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import { useTimedSequence } from '../../hooks/useTimedSequence.js'
import { useHoldToFill } from '../../hooks/useHoldToFill.js'

// Timelines (ms). About 2.5 seconds each. Steps whose name is in END_STEPS
// show the "end" caption ("It walked away."), the others the "start" caption.
const SEQUENCES = {
  mask: {
    normal: [
      { name: 'raise', ms: 300 },
      { name: 'hold', ms: 1500 },
      { name: 'lower', ms: 300 },
      { name: 'return', ms: 500 },
    ],
    reduced: [
      { name: 'raise', ms: 500 },
      { name: 'hold', ms: 1300 },
      { name: 'lower', ms: 500 },
      { name: 'return', ms: 500 },
    ],
  },
  flashlight: {
    normal: [
      { name: 'dark', ms: 300 },
      { name: 'flash', ms: 260 },
      { name: 'gap', ms: 200 },
      { name: 'flash', ms: 260 },
      { name: 'gap', ms: 200 },
      { name: 'flash', ms: 260 },
      { name: 'gap', ms: 200 },
      { name: 'gone', ms: 400 },
      { name: 'return', ms: 600 },
    ],
    // No flicker: one steady beam, Foxy simply fades.
    reduced: [
      { name: 'dark', ms: 400 },
      { name: 'flash', ms: 1000 },
      { name: 'gone', ms: 500 },
      { name: 'return', ms: 600 },
    ],
  },
  musicBox: {
    // Starts only when the box is fully wound.
    normal: [
      { name: 'calm', ms: 1600 },
      { name: 'return', ms: 700 },
    ],
    reduced: [
      { name: 'calm', ms: 1600 },
      { name: 'return', ms: 700 },
    ],
  },
}

const END_STEPS = new Set(['lower', 'return', 'gone', 'calm'])
const WIND_DURATION_MS = 2000

/*
 * How the character image looks in the current step, one function per defense.
 * Each returns Tailwind classes, plus an inline style when a value is computed
 * from data (Foxy's scale depends on how many flashes happened).
 */

// Mask: the character fades out behind the eye holes while the mask is on.
function maskImageState({ name }) {
  const hidden = name === 'hold' || name === 'lower'
  return { className: `motion-fade ${hidden ? 'opacity-0' : 'opacity-100'}` }
}

// Flashlight: every flash pushes Foxy further back, then he is gone and returns.
function flashlightImageState({ name, steps, stepIndex, reducedMotion }) {
  const fade = reducedMotion ? 'motion-fade' : 'transition-[opacity,transform] duration-300'
  if (name === 'gone') return { className: `${fade} opacity-0` }
  if (!name || name === 'return') return { className: `${fade} opacity-100` } // idle or coming back

  const flashes = steps.slice(0, stepIndex + 1).filter((step) => step.name === 'flash').length
  if (reducedMotion) return { className: `motion-fade ${flashes > 0 ? 'opacity-0' : 'opacity-100'}` }
  return {
    className: fade,
    style: { transform: `scale(${1 - flashes * 0.14})`, opacity: 1 - flashes * 0.22 },
  }
}

// Music box: the Puppet sways gently and fades out calmly (no sway with reduced motion).
function musicBoxImageState({ name, reducedMotion }) {
  if (name !== 'calm') return { className: 'motion-fade opacity-100' }
  return {
    className: reducedMotion ? 'motion-fade opacity-0' : 'animate-sway transition-opacity duration-1400 opacity-0',
  }
}

const IMAGE_STATE = { mask: maskImageState, flashlight: flashlightImageState, musicBox: musicBoxImageState }

/**
 * @param {{
 *   character: { name: string, img: string },
 *   camLabel: string,   // e.g. "CAM 07"
 * }} props
 */
function DefenseFeed({ character, camLabel }) {
  const defense = getDefenseForCharacter(character)
  const reducedMotion = prefersReducedMotion()
  const steps = SEQUENCES[defense.id][reducedMotion ? 'reduced' : 'normal']
  const { step, stepIndex, running, start } = useTimedSequence(steps)
  // Global sound setting (navbar speaker), shared with the phone ring.
  const { soundOn } = useSound()
  // "Survival expert" star: every defense used once.
  const { recordDefense } = useAchievements()

  // Music box only: press-and-hold winding. Full -> the calm sequence starts.
  const winder = useHoldToFill({
    durationMs: WIND_DURATION_MS,
    disabled: running,
    onComplete: () => {
      if (soundOn) playMusicBoxArpeggio()
      recordDefense('musicBox')
      start()
    },
  })
  const { reset: resetWinder } = winder

  // The circle empties again while the Puppet comes back.
  useEffect(() => {
    if (step?.name === 'return' && defense.id === 'musicBox') resetWinder()
  }, [step, defense.id, resetWinder])

  // Optional sound: one soft note at every 20% while winding.
  const windStep = Math.floor(winder.progress * 5)
  useEffect(() => {
    if (soundOn && winder.holding && windStep > 0 && windStep < 5) playWindTick(windStep - 1)
    // Only when a new 20% step is reached (not on every frame).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windStep])

  const image = IMAGE_STATE[defense.id]({ name: step?.name, steps, stepIndex, reducedMotion })

  let caption = ''
  if (running) caption = END_STEPS.has(step.name) ? defense.captions.end : defense.captions.start
  else if (defense.id === 'musicBox' && winder.holding) caption = defense.captions.start

  return (
    <div>
      {/* Camera feed frame */}
      <div className="relative aspect-square overflow-hidden border-2 border-stage-600 bg-stage-950 bg-[radial-gradient(ellipse_at_50%_0%,rgb(246_185_59/0.25),transparent_70%)] sm:aspect-[4/3]">
        <div className={`absolute inset-0 p-4 ${image.className}`} style={image.style}>
          <ApiImage path={character.img} alt={character.displayName ?? character.name} aspect="none" className="size-full" priority />
        </div>

        {defense.id === 'mask' && <MaskOverlay phase={step?.name ?? null} reducedMotion={reducedMotion} />}
        {defense.id === 'flashlight' && (
          <FlashlightOverlay
            active={running && step.name !== 'return'}
            lit={step?.name === 'flash'}
            flashKey={stepIndex}
            reducedMotion={reducedMotion}
          />
        )}

        <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
        <p className="absolute top-3 left-3 font-display text-2xl leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
          {camLabel}
        </p>
        <p className="absolute top-3 right-3 flex items-center gap-1.5 font-display text-xl leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
          <span aria-hidden="true" className="inline-block size-2.5 animate-blink rounded-full bg-alarm" />
          REC
        </p>
      </div>

      {/* Caption, announced to screen readers */}
      <p aria-live="polite" className="mt-2 min-h-7 font-display text-xl leading-7 text-monitor">
        {caption}
      </p>

      {/* Controls */}
      <div className="mt-1 flex flex-wrap items-center gap-3">
        {defense.id === 'musicBox' ? (
          <MusicBoxControl
            progress={winder.progress}
            onHoldStart={winder.startHold}
            onHoldEnd={winder.stopHold}
            disabled={running}
          />
        ) : (
          <DefenseButton
            defense={defense}
            onClick={() => {
              recordDefense(defense.id)
              start()
            }}
            disabled={running}
          />
        )}
      </div>
      <p className="mt-2 text-sm text-stone-400">{defense.description}</p>
    </div>
  )
}

export default DefenseFeed
