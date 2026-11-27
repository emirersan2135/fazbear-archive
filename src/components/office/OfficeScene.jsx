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
import { useEffect, useReducer, useRef, useState } from 'react'
import ApiImage from '../common/ApiImage.jsx'
import PixelDialog from '../common/PixelDialog.jsx'
import { BUTTON_PIXEL } from '../common/buttonStyles.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import OfficeDoorway from './OfficeDoorway.jsx'
import DoorPanel from './DoorPanel.jsx'
import OfficeWall from './OfficeWall.jsx'
import OfficeDesk from './OfficeDesk.jsx'
import GlowingEyes from './GlowingEyes.jsx'
import { DISPLAY, DOORWAY_CHARACTER, EYES, getUsage, initialOfficeState, officeReducer } from './officeState.js'

const POKE_RETURN_MS = 4500
const DRAIN_EVERY_MS = 6000
const randomReturnDelay = () => 6000 + Math.random() * 4000 // 6-10 s
// Usage bar colors like the game: green, green, yellow, red, red.
const USAGE_COLORS = ['bg-monitor', 'bg-monitor', 'bg-spotlight', 'bg-alarm', 'bg-alarm']

// Freddy and Bonnie stand in the middle of the room (author's placement).
const STANDING = [
  { name: 'bonnie', box: { x: 29, y: 43, w: 12, h: 29 } },
  { name: 'freddy', box: { x: 59, y: 42, w: 12.5, h: 30 } },
]

/**
 * @param {{
 *   cast: { freddy?: object, bonnie?: object, chica?: object, foxy?: object },
 *   quotes: Array<{ id: number, quote: string, said: string }> | null,
 *   onOpenClipping: (index: number) => void,
 *   onOpenHelpWanted: () => void,
 *   onOpenContract: () => void,
 *   onOpenPhone: () => void,
 *   onOpenMonitor: () => void,
 *   onOpenHandbook: () => void,
 * }} props
 */
function OfficeScene({ cast, quotes, onOpenClipping, onOpenHelpWanted, onOpenContract, onOpenPhone, onOpenMonitor, onOpenHandbook }) {
  const [state, dispatch] = useReducer(officeReducer, initialOfficeState)
  const [dialogQuote, setDialogQuote] = useState(null)
  const reducedMotion = prefersReducedMotion()
  const scrollRef = useRef(null)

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

  function toggleDoor(side) {
    const opening = state.doors[side]
    dispatch({ type: 'toggleDoor', side })
    // After the door opens, the doorway stays empty for a while, then they come back.
    if (opening) later(() => dispatch({ type: 'returnCharacter', name: DOORWAY_CHARACTER[side] }), randomReturnDelay())
  }

  function poke(name) {
    dispatch({ type: 'poke', name })
    later(() => dispatch({ type: 'returnCharacter', name }), POKE_RETURN_MS)
    // If the API has recorded messages from this character, show one.
    const own = (quotes ?? []).filter((quote) => quote.said.toLowerCase() === DISPLAY[name].toLowerCase())
    if (own.length > 0) setDialogQuote(own[Math.floor(Math.random() * own.length)])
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
        <div className="@container relative mx-auto aspect-video w-full min-w-240 overflow-hidden bg-[linear-gradient(180deg,#0d0b0a,#1c1815_45%,#141110)] lg:min-w-0">
          {/* Red/black checkered strip on the lower wall */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[64%] h-[7%] bg-[conic-gradient(#6f1414_25%,#0b0b0b_0_50%,#6f1414_0_75%,#0b0b0b_0)] bg-size-[2.4cqw_2.4cqw]"
          />
          {/* Checkered floor */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[71%] bottom-0 bg-[conic-gradient(#2c2824_25%,#141210_0_50%,#2c2824_0_75%,#141210_0)] bg-size-[5cqw_5cqw]"
          />

          <OfficeWall band={cast} onOpenClipping={onOpenClipping} onOpenHelpWanted={onOpenHelpWanted} />

          {/* Freddy and Bonnie in the shadows: click them and they step back */}
          {STANDING.map(({ name, box }) => {
            const character = cast[name]
            const away = state.away[name]
            return (
              <button
                key={name}
                type="button"
                disabled={away || !character}
                onClick={() => poke(name)}
                aria-label={`${DISPLAY[name]} is standing in the dark. Shine the lamp on him.`}
                style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%` }}
                className={`group absolute z-10 focus-visible:ring-4 focus-visible:ring-monitor focus-visible:outline-none ${
                  away
                    ? 'opacity-0 transition-opacity delay-300 duration-1000 motion-safe:scale-90 motion-safe:transition-[opacity,transform]'
                    : 'opacity-100 transition-opacity duration-700'
                }`}
              >
                {character && (
                  <span className="relative block mask-[linear-gradient(to_bottom,black_60%,transparent_100%)]">
                    <ApiImage
                      path={character.img}
                      alt=""
                      aspect="portrait"
                      fit="cover"
                      imgClassName="brightness-[0.32] group-hover:brightness-50 group-focus-visible:brightness-50"
                    />
                    <GlowingEyes eyes={EYES[name]} visible={away} />
                  </span>
                )}
              </button>
            )
          })}

          <OfficeDoorway
            side="left"
            character={cast.foxy}
            eyes={EYES.foxy}
            present={!state.away.foxy}
            lit={state.lights.left}
            closed={state.doors.left}
            reducedMotion={reducedMotion}
          />
          <OfficeDoorway
            side="right"
            character={cast.chica}
            eyes={EYES.chica}
            present={!state.away.chica}
            lit={state.lights.right}
            closed={state.doors.right}
            reducedMotion={reducedMotion}
          />
          {['left', 'right'].map((side) => (
            <DoorPanel
              key={side}
              side={side}
              doorClosed={state.doors[side]}
              lightOn={state.lights[side]}
              onToggleDoor={() => toggleDoor(side)}
              onToggleLight={() => dispatch({ type: 'toggleLight', side })}
            />
          ))}

          <OfficeDesk
            onOpenContract={onOpenContract}
            onOpenPhone={onOpenPhone}
            onOpenMonitor={onOpenMonitor}
            onOpenHandbook={onOpenHandbook}
          />

          {/* Hanging lamp with a warm orange shade */}
          <div aria-hidden="true" className="absolute top-0 left-1/2 z-30 h-[6%] w-[0.2%] -translate-x-1/2 bg-stone-700" />
          <div
            aria-hidden="true"
            className="absolute top-[5.5%] left-1/2 z-30 h-[5%] w-[7%] -translate-x-1/2 bg-[linear-gradient(180deg,#9a3412,#ea580c)] [clip-path:polygon(25%_0,75%_0,100%_100%,0_100%)]"
          />
          {/* Its light: subtle flicker all the time, a stronger one when Freddy or Bonnie is clicked */}
          <div
            key={state.flicker}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_45%_70%_at_50%_10%,rgb(255_170_80/0.22),transparent_75%)] ${
              state.flicker > 0 ? 'motion-safe:animate-lamp-flicker' : 'motion-safe:animate-flicker'
            }`}
          />
          {/* Darkness around the edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_75%_75%_at_50%_45%,transparent_45%,rgb(0_0_0/0.75)_100%)]"
          />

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

          {/* A recorded message from a clicked character (only if the API has one) */}
          {dialogQuote && (
            <div className="absolute inset-x-[25%] bottom-[4%] z-40">
              <PixelDialog
                key={dialogQuote.id}
                pages={[dialogQuote.quote]}
                speaker={dialogQuote.said.toUpperCase()}
                allowReadAll={false}
                textClassName="text-[1.6cqw]"
                endContent={
                  <button type="button" onClick={() => setDialogQuote(null)} className={BUTTON_PIXEL}>
                    Close
                  </button>
                }
              />
            </div>
          )}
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
