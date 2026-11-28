// Game 3, "Whack-a-Bot": nine holes cut into a long party table. Main Cast
// heads (their API images in a soft round mask) pop up; whack them before they
// go down. Leave Golden Freddy alone. The rules live in useWhackABot.
// Keyboard: 1-9 like a numpad (7 8 9 on top), P pauses.
//
// A note from me: a pizzeria arcade is not complete without a hammer game.
// Here the moles are the animatronics, and Golden Freddy, the series' most
// famous easter egg, is the one head you should never touch.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useWhackABot, ROUND_MS, WHACK_LIVES } from '../../hooks/useWhackABot.js'
import { useSoundEffects } from '../../hooks/useSoundEffects.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import { usePageVisible } from '../../hooks/usePageVisible.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { formatScore } from '../../utils/arcadeGames.js'
import ApiImage from '../common/ApiImage.jsx'
import GlitchText from '../common/GlitchText.jsx'
import { BUTTON_PIXEL, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'
import GameHeader, { Lives } from './GameHeader.jsx'
import GameOver from './GameOver.jsx'
import PixelBanner from './PixelBanner.jsx'

// Hole index (0 = top left) -> key, numpad layout: 7 8 9 / 4 5 6 / 1 2 3.
const HOLE_KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3']

// A small pixel hammer as the mouse cursor (an inline SVG, hot spot at the head).
const HAMMER_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 16 16' shape-rendering='crispEdges'><rect x='1' y='2' width='9' height='5' fill='#9ca3af'/><rect x='1' y='2' width='9' height='1' fill='#e5e7eb'/><rect x='5' y='7' width='2' height='8' fill='#92400e'/><rect x='5' y='13' width='2' height='2' fill='#451a03'/></svg>"
const HAMMER_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(HAMMER_SVG)}") 6 4, pointer`

/**
 * @param {{ cast: object[], best: number, onFinish: (score: number) => void, onExit: () => void }} props
 */
function WhackABot({ cast, best, onFinish, onExit }) {
  // Normal heads: the Main Cast without Golden Freddy (he has his own role).
  const heads = useMemo(() => cast.filter((character) => character.name !== 'Golden Freddy'), [cast])
  const goldenFreddy = cast.find((character) => character.name === 'Golden Freddy')
  const visible = usePageVisible()
  const { state, whackHole, start, togglePause, restart } = useWhackABot(heads.length, { visible })
  const playSound = useSoundEffects()
  const { reportGameResult } = useAchievements()
  const reducedMotion = prefersReducedMotion()
  const [bestAtStart, setBestAtStart] = useState(best)
  const { phase, paused, events } = state
  const primaryRef = useRef(null)

  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true })
  }, [phase, paused])
  useEffect(() => {
    if (events.bonk > 0) playSound('bonk')
  }, [events.bonk, playSound])
  useEffect(() => {
    if (events.golden > 0) playSound('hit')
  }, [events.golden, playSound])
  useEffect(() => {
    if (phase !== 'over') return
    reportGameResult('whack', { score: state.score, lives: state.lives, goldenHits: events.golden }) // stars and prizes
    playSound(state.lostReason === 'time' ? 'chime' : 'gameOver')
    onFinish(state.score)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // 1-9 whack, P/Escape pause (Escape still exits outside of a round).
  useEffect(() => {
    function handleKeyDown(event) {
      if (phase !== 'playing') return
      const hole = HOLE_KEYS.indexOf(event.key)
      if (hole >= 0 && !paused) {
        event.preventDefault()
        whackHole(hole)
      } else if (event.key === 'Escape' || event.key.toLowerCase() === 'p') {
        event.preventDefault()
        event.stopPropagation()
        togglePause()
      }
    }
    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [phase, paused, whackHole, togglePause])

  function playAgain() {
    setBestAtStart(Math.max(bestAtStart, state.score))
    restart()
  }

  if (phase === 'over') {
    return (
      <div className="m-auto w-full max-w-xl px-4">
        <GameOver
          won={state.lostReason === 'time'}
          wonText="TIME UP!"
          reason="GOLDEN FREDDY GOT YOU"
          score={state.score}
          best={bestAtStart}
          onPlayAgain={playAgain}
          onExit={onExit}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center gap-3 px-3 py-3">
      <GameHeader
        items={[
          { label: 'TIME', value: `${Math.ceil(state.timeLeft / 1000)}s` },
          { label: 'SCORE', value: formatScore(state.score) },
          { label: 'LIVES', value: <Lives lives={state.lives} max={WHACK_LIVES} /> },
          { label: 'COMBO', value: `x${state.combo}` },
        ]}
      />
      <div className="h-2 w-full max-w-md border border-stage-600 bg-stage-900" aria-hidden="true">
        <div className="h-full bg-spotlight" style={{ width: `${(state.timeLeft / ROUND_MS) * 100}%` }} />
      </div>

      {/* Table + touch Pause button: side by side on a phone held sideways (too little height for both) */}
      <div className="flex w-full flex-col items-center gap-3 landscape:pointer-coarse:flex-row landscape:pointer-coarse:justify-center">
      {/* The long party table with nine holes (the hammer is the mouse cursor) */}
      <div
        className="@container relative w-[min(100%,calc((var(--app-h)-14rem)*1.25))] landscape:pointer-coarse:w-[min(calc(100%-10rem),calc((var(--app-h)-10rem)*1.25))] rounded-[2cqw] border-[0.8cqw] border-[#5b3a1e] bg-[conic-gradient(#b91c1c_25%,#f5f5f4_0_50%,#b91c1c_0_75%,#f5f5f4_0)] bg-size-[8cqw_8cqw] p-[4cqw] shadow-[0_2cqw_4cqw_rgb(0_0_0/0.8)]"
        style={{ cursor: HAMMER_CURSOR }}
      >
        {/* Party hats on the table (decoration) */}
        <span aria-hidden="true" className="absolute top-[1%] left-[3%] h-[7%] w-[5%] bg-[linear-gradient(90deg,#3b82f6_50%,#facc15_50%)] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
        <span aria-hidden="true" className="absolute top-[1%] right-[3%] h-[7%] w-[5%] bg-[linear-gradient(90deg,#22c55e_50%,#ec4899_50%)] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />

        <div className="grid grid-cols-3 gap-[4cqw]">
          {state.holes.map((hole, index) => {
            const character = hole ? (hole.golden ? goldenFreddy : heads[hole.character]) : null
            const label = hole && !hole.bonked ? (hole.golden ? 'Golden Freddy, do not hit' : character?.displayName) : 'empty'
            return (
              <button
                key={index}
                type="button"
                onPointerDown={(event) => {
                  // Pointer down feels faster than click for a reaction game (touch and mouse).
                  event.preventDefault()
                  whackHole(index)
                }}
                onClick={(event) => {
                  // Keyboard Enter/Space on a focused hole (pointer clicks were handled above).
                  if (event.detail === 0) whackHole(index)
                }}
                aria-label={`Hole ${HOLE_KEYS[index]}: ${label}`}
                className="relative aspect-square cursor-[inherit] touch-manipulation overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_40%,#000_55%,#1c1917_70%)] shadow-[inset_0_1.5cqw_2cqw_rgb(0_0_0)] focus-visible:outline-[0.6cqw] focus-visible:outline-monitor"
              >
                {hole && character && (
                  <span
                    key={hole.id}
                    className={`absolute inset-[10%] block overflow-hidden rounded-full mask-[radial-gradient(circle,black_60%,transparent_72%)] ${
                      reducedMotion ? '' : hole.bonked ? 'animate-squash' : 'animate-pop-up'
                    } ${hole.bonked && reducedMotion ? 'opacity-40' : ''}`}
                  >
                    <ApiImage path={character.img} alt="" aspect="none" fit="cover" className="size-full" />
                  </span>
                )}
                <span aria-hidden="true" className="absolute bottom-[4%] left-1/2 -translate-x-1/2 font-pixel text-[2.2cqw] text-stone-500 pointer-coarse:hidden">
                  {HOLE_KEYS[index]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Golden Freddy was hit: "IT'S ME" for a moment */}
        {events.golden > 0 && (
          <div
            key={events.golden}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 grid place-items-center bg-black/85 ${reducedMotion ? 'animate-fade-out' : 'animate-scare [animation-duration:0.8s]'}`}
          >
            <GlitchText text="IT'S ME" animated={!reducedMotion} className="text-[10cqw] leading-none" />
          </div>
        )}

        {(phase === 'intro' || paused) && (
          <div className="absolute inset-0 grid place-items-center rounded-[1cqw] bg-black/85 p-3">
            <div className="flex max-w-md flex-col items-center gap-3 text-center">
              <PixelBanner text={paused ? 'PAUSED' : 'WHACK-A-BOT'} tone="info" size="sm" />
              <ul className="space-y-1 font-display text-lg leading-snug text-stone-200">
                <li className="pointer-coarse:hidden">Click the heads, or press 1-9 (numpad layout).</li>
                <li className="hidden pointer-coarse:list-item">Tap the heads as fast as you can.</li>
                <li>Never hit Golden Freddy. 45 seconds, 3 lives.</li>
                <li>
                  Hits in a row give a combo bonus.<span className="pointer-coarse:hidden"> P: pause.</span>
                </li>
              </ul>
              {paused ? (
                <div className="flex flex-wrap justify-center gap-2">
                  <button ref={primaryRef} type="button" onClick={togglePause} className={BUTTON_PIXEL_GO}>
                    Resume
                  </button>
                  <button type="button" onClick={restart} className={BUTTON_PIXEL}>
                    Restart
                  </button>
                  <button type="button" onClick={onExit} className={BUTTON_PIXEL}>
                    Exit
                  </button>
                </div>
              ) : (
                <button ref={primaryRef} data-autofocus type="button" onClick={start} className={BUTTON_PIXEL_GO}>
                  Start ▶
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Touch screens have no P key, so they get a Pause button */}
      {phase === 'playing' && !paused && (
        <button type="button" onClick={togglePause} className={`${BUTTON_PIXEL} hidden pointer-coarse:inline-flex`}>
          ❚❚ Pause
        </button>
      )}
      </div>

      <p aria-live="polite" className="sr-only">
        {state.message}
      </p>
    </div>
  )
}

export default WhackABot
