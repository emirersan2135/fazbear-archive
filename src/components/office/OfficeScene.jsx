// The FNaF 1 style security office, drawn by hand with Tailwind, inline SVG and
// API images. It is the home page: doors, lights and animatronics work, and the
// objects on the wall and the desk open the site's stories in modals.
//
// A note from me: in the first game you never leave this little office. You
// sit there from 12 AM to 6 AM, check the cameras, close the doors, flash the
// lights and read the newspaper clippings on the wall. Everything you learn
// about the story happens in this room. That's why the home page IS the office:
// the lore, the phone call and your contract are all things you find in it.
//
// Sizes use container query units (cqw = 1% of the scene's width), so the
// whole scene scales like one picture. All state lives in one useReducer.
//
// Layers (z-index): walls, grime and desk (0-20) -> darkness: tint, lamp
// light, vignette, power dips, film grain (25-30) -> everything clickable
// (35, with a glow outline) -> power indicator and hint (40).
import { useEffect, useReducer, useRef } from 'react'
import ApiImage from '../common/ApiImage.jsx'
import { BUTTON_PIXEL } from '../common/buttonStyles.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { useLocalStorage } from '../../hooks/useLocalStorage.js'
import OfficeDoorway from './OfficeDoorway.jsx'
import DoorPanel from './DoorPanel.jsx'
import OfficeWall from './OfficeWall.jsx'
import OfficeDesk from './OfficeDesk.jsx'
import OfficeGrime from './OfficeGrime.jsx'
import OfficeObject from './OfficeObject.jsx'
import GlowingEyes from './GlowingEyes.jsx'
import { DOORWAY_CHARACTER, EYES, getUsage, initialOfficeState, officeReducer } from './officeState.js'

const POKE_RETURN_MS = 4500
const FILE_DELAY_MS = 500 // the lamp flickers first, then the personnel file opens
const DRAIN_EVERY_MS = 6000
const randomReturnDelay = () => 6000 + Math.random() * 4000 // 6-10 s
// Usage bar colors like the game: green, green, yellow, red, red.
const USAGE_COLORS = ['bg-monitor', 'bg-monitor', 'bg-spotlight', 'bg-alarm', 'bg-alarm']
const HINT_KEY = 'fazbear-office-hint:v1'
const validateDismissed = (value) => (typeof value === 'boolean' ? value : undefined)

// Freddy and Bonnie stand in the middle of the room (author's placement).
const STANDING = [
  { name: 'bonnie', box: { x: 29, y: 43, w: 12 } },
  { name: 'freddy', box: { x: 59, y: 42, w: 12.5 } },
]

/**
 * @param {{
 *   cast: { freddy?: object, bonnie?: object, chica?: object, foxy?: object },
 *   onOpenCharacter: (name: 'freddy' | 'bonnie' | 'chica' | 'foxy') => void,
 *   onOpenClipping: (index: number) => void,
 *   onOpenHelpWanted: () => void,
 *   onOpenContract: () => void,
 *   onOpenPhone: () => void,
 *   onOpenMonitor: () => void,
 *   onOpenHandbook: () => void,
 *   doorsHintKey: number,   // increases when the "Use the doors and lights" hint is clicked
 * }} props
 */
function OfficeScene({
  cast,
  onOpenCharacter,
  onOpenClipping,
  onOpenHelpWanted,
  onOpenContract,
  onOpenPhone,
  onOpenMonitor,
  onOpenHandbook,
  doorsHintKey,
}) {
  const [state, dispatch] = useReducer(officeReducer, initialOfficeState)
  const [hintDismissed, setHintDismissed] = useLocalStorage(HINT_KEY, false, validateDismissed)
  const reducedMotion = prefersReducedMotion()
  const scrollRef = useRef(null)
  const leftDoorRef = useRef(null)

  // Every timer of the scene, so all of them can be cleared on unmount.
  const timers = useRef(new Set())
  const later = (callback, ms) => {
    const id = setTimeout(() => {
      timers.current.delete(id)
      callback()
    }, ms)
    timers.current.add(id)
  }
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((id) => clearTimeout(id))
  }, [])

  // Power drains slowly (visual only; the NightClock has its own power).
  useEffect(() => {
    const intervalId = setInterval(() => dispatch({ type: 'drain' }), DRAIN_EVERY_MS)
    return () => clearInterval(intervalId)
  }, [])

  // On narrow screens the scene scrolls inside its box: start looking at the middle.
  useEffect(() => {
    const box = scrollRef.current
    if (box) box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2
  }, [])

  // The "Use the doors and lights" hint chip moves keyboard focus to the left DOOR button.
  useEffect(() => {
    if (doorsHintKey > 0) leftDoorRef.current?.focus()
  }, [doorsHintKey])

  function toggleDoor(side) {
    const opening = state.doors[side]
    dispatch({ type: 'toggleDoor', side })
    // After the door opens, the doorway stays empty for a while, then they come back.
    if (opening) later(() => dispatch({ type: 'returnCharacter', name: DOORWAY_CHARACTER[side] }), randomReturnDelay())
  }

  // Clicking an animatronic: the lamp flickers and it steps back into the
  // dark (a short game reaction), then its personnel file opens.
  function openCharacter(name) {
    dispatch({ type: 'poke', name })
    later(() => dispatch({ type: 'returnCharacter', name }), POKE_RETURN_MS)
    later(() => onOpenCharacter(name), FILE_DELAY_MS)
  }

  function look(direction) {
    const box = scrollRef.current
    box?.scrollBy({ left: direction * box.clientWidth * 0.45, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const usage = getUsage(state)

  return (
    <div>
      {/* The scene scrolls inside this box on narrow screens; the page itself never does. */}
      <div ref={scrollRef} className="overflow-x-auto overscroll-x-contain rounded border-2 border-stage-700">
        <div className="@container relative mx-auto aspect-video w-full min-w-240 overflow-hidden bg-[linear-gradient(180deg,#0a0908,#16130f_45%,#100d0b)] lg:min-w-0">
          {/* Red/black checkered strip on the lower wall */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[64%] h-[7%] bg-[conic-gradient(#5a1212_25%,#0b0b0b_0_50%,#5a1212_0_75%,#0b0b0b_0)] bg-size-[2.4cqw_2.4cqw]"
          />
          {/* Checkered floor */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[71%] bottom-0 bg-[conic-gradient(#26221e_25%,#121010_0_50%,#26221e_0_75%,#121010_0)] bg-size-[5cqw_5cqw]"
          />

          <OfficeGrime />
          <OfficeWall band={cast} onOpenClipping={onOpenClipping} onOpenHelpWanted={onOpenHelpWanted} />

          {/* Freddy and Bonnie in the shadows: click them to open their file */}
          {STANDING.map(({ name, box }) => {
            const character = cast[name]
            if (!character) return null
            const away = state.away[name]
            return (
              <OfficeObject
                key={name}
                label={character.displayName}
                ariaLabel={`${character.displayName} is standing in the dark. Open the personnel file.`}
                onClick={() => openCharacter(name)}
                box={box}
                glow="spotlight"
                inactive={away}
              >
                <span
                  className={`block ${
                    away
                      ? 'opacity-0 transition-opacity delay-300 duration-1000 motion-safe:scale-90 motion-safe:transition-[opacity,transform]'
                      : 'opacity-100 transition-opacity duration-700'
                  }`}
                >
                  <span className="relative block mask-[linear-gradient(to_bottom,black_60%,transparent_100%)]">
                    <ApiImage path={character.img} alt="" aspect="portrait" fit="cover" imgClassName="brightness-[0.4]" />
                    <GlowingEyes eyes={EYES[name]} visible={away} />
                  </span>
                </span>
              </OfficeObject>
            )
          })}

          {[
            ['left', cast.foxy, 'foxy'],
            ['right', cast.chica, 'chica'],
          ].map(([side, character, name]) => (
            <OfficeDoorway
              key={side}
              side={side}
              character={character}
              eyes={EYES[name]}
              present={!state.away[name]}
              lit={state.lights[side]}
              closed={state.doors[side]}
              reducedMotion={reducedMotion}
              onOpenFile={() => openCharacter(name)}
            />
          ))}
          {['left', 'right'].map((side) => (
            <DoorPanel
              key={side}
              side={side}
              doorClosed={state.doors[side]}
              lightOn={state.lights[side]}
              onToggleDoor={() => toggleDoor(side)}
              onToggleLight={() => dispatch({ type: 'toggleLight', side })}
              doorButtonRef={side === 'left' ? leftDoorRef : undefined}
              hintKey={doorsHintKey}
            />
          ))}

          <OfficeDesk
            onOpenContract={onOpenContract}
            onOpenPhone={onOpenPhone}
            onOpenMonitor={onOpenMonitor}
            onOpenHandbook={onOpenHandbook}
          />

          {/* Hanging lamp, high up so the whole "CELEBRATE!" stays readable */}
          <div aria-hidden="true" className="absolute top-0 left-1/2 z-20 h-[2.5%] w-[0.2%] -translate-x-1/2 bg-stone-800" />
          <div
            aria-hidden="true"
            className="absolute top-[2%] left-1/2 z-20 h-[4.5%] w-[6%] -translate-x-1/2 bg-[linear-gradient(180deg,#7c2d12,#c2410c)] [clip-path:polygon(25%_0,75%_0,100%_100%,0_100%)]"
          />

          {/* Darkness. 1) Dull, greenish-sepia tint: lower saturation and brightness of everything below. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-25 bg-[rgb(36_42_20/0.22)] backdrop-brightness-75 backdrop-saturate-50 backdrop-sepia-30"
          />
          {/* 2) The only warm light: the cone under the lamp. Subtle flicker all the time,
                 a stronger one when an animatronic is clicked. */}
          <div
            key={state.flicker}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_32%_75%_at_50%_6%,rgb(255_170_80/0.24),rgb(255_150_60/0.06)_55%,transparent_75%)] ${
              state.flicker > 0 ? 'motion-safe:animate-lamp-flicker' : 'motion-safe:animate-flicker'
            }`}
          />
          {/* 3) Heavy vignette: the corners fall off into darkness */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_68%_72%_at_50%_42%,transparent_30%,rgb(0_0_0/0.55)_70%,rgb(0_0_0/0.92)_100%)]"
          />
          {/* 4) Now and then the power dips for a moment (motion-safe only) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-black opacity-0 motion-safe:animate-light-dip" />
          {/* 5) Faint film grain over the whole scene */}
          <div aria-hidden="true" className="tv-static pointer-events-none absolute inset-[-10%] z-30 opacity-40 motion-safe:animate-noise" />

          {/* First visit: what can be clicked (dismissed for good with ✕) */}
          {!hintDismissed && (
            <div className="absolute top-[1.5%] left-1/2 z-40 flex -translate-x-1/2 items-center gap-[0.8cqw] border-2 border-monitor bg-black/90 py-[0.3cqw] pl-[1cqw] font-pixel text-[0.95cqw] leading-none whitespace-nowrap text-monitor">
              Everything that glows can be clicked
              <button
                type="button"
                onClick={() => setHintDismissed(true)}
                aria-label="Dismiss the hint"
                className="grid min-h-8 min-w-8 place-items-center text-stone-100 hover:text-monitor focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
              >
                ✕
              </button>
            </div>
          )}

          {/* Power indicator (visual only) */}
          <div className="absolute bottom-[2.5%] left-[1.5%] z-40 font-pixel text-[0.9cqw] leading-relaxed text-stone-100 [text-shadow:0_0.15cqw_0_#000]">
            <p>
              Power left: <span className="text-monitor">{Math.round(state.power)}%</span>
            </p>
            <p className="flex items-center gap-[0.4cqw]">
              Usage:
              {[1, 2, 3, 4, 5].map((bar) => (
                <span
                  key={bar}
                  aria-hidden="true"
                  className={`inline-block h-[1.2cqw] w-[0.7cqw] ${bar <= usage ? USAGE_COLORS[bar - 1] : 'bg-stage-700'}`}
                />
              ))}
              <span className="sr-only">{usage} of 5</span>
            </p>
          </div>
        </div>
      </div>

      {/* Captions (doors, lights, characters), announced politely */}
      <p aria-live="polite" className="mt-2 min-h-6 font-pixel text-[10px] leading-relaxed text-monitor sm:text-xs">
        {state.caption}
      </p>

      {/* Turn your head on narrow screens */}
      <div className="mt-2 flex justify-between gap-2 lg:hidden">
        <button type="button" onClick={() => look(-1)} className={BUTTON_PIXEL}>
          ◀ Look left
        </button>
        <button type="button" onClick={() => look(1)} className={BUTTON_PIXEL}>
          Look right ▶
        </button>
      </div>
    </div>
  )
}

export default OfficeScene
