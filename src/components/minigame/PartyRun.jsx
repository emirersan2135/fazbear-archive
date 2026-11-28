// Game 1, "Party Run": steer Freddy through a top-down 8-bit pizzeria, pick up
// cake in the kitchen and bring it to the children at the party tables before
// they get upset, while animatronics patrol the halls.
// The rules and the game loop live in usePartyRun; this file is the screen,
// the keyboard and the menus. Everything is drawn with CSS/SVG; the
// characters are their API images in round tokens.
//
// A note from me: FNaF 2 has hidden 8-bit minigames where you walk a character
// through the pizzeria from above, and in one of them Freddy brings cake to
// children. I rebuilt that idea as my own small game, and the levels use the
// rooms of this site's camera map: the stage, the dining area, Pirate Cove,
// the halls, the kitchen and the party rooms.
import { useEffect, useRef, useState } from 'react'
import { usePartyRun, LEVEL_COUNT, START_LIVES } from '../../hooks/usePartyRun.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import { useSoundEffects } from '../../hooks/useSoundEffects.js'
import { usePageVisible } from '../../hooks/usePageVisible.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { formatScore } from '../../utils/arcadeGames.js'
import GlitchText from '../common/GlitchText.jsx'
import { BUTTON_PIXEL, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'
import GameOver from './GameOver.jsx'
import PixelBanner from './PixelBanner.jsx'
import PartyRunHud from './PartyRunHud.jsx'
import PartyRunMap from './PartyRunMap.jsx'
import DPad from './DPad.jsx'

// Arrow keys and WASD -> direction.
const MOVE_KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}
const LOST_REASONS = { time: "TIME'S UP", caught: 'CAUGHT ONE TIME TOO MANY', upset: 'THE PARTY IS OVER' }

/** How to play (start screen and pause menu). */
function Controls() {
  return (
    <ul className="space-y-1 text-left font-display text-lg leading-snug text-stone-300 sm:text-xl">
      {/* Keyboard hints on computers, touch hints on phones and tablets */}
      <li className="pointer-coarse:hidden">Arrow keys / WASD: walk. Hold to keep walking.</li>
      <li className="hidden pointer-coarse:list-item">D-pad: walk. Hold a button to keep walking.</li>
      <li>Walk onto the kitchen counter to pick up a cake.</li>
      <li>Stand next to a waiting table to deliver it.</li>
      <li>
        Avoid the animatronics.<span className="pointer-coarse:hidden"> P or Esc: pause.</span>
        <span className="hidden pointer-coarse:inline"> Pause button: pause.</span>
      </li>
    </ul>
  )
}

/** A centered panel over the map (start, pause, level complete). */
function Overlay({ children }) {
  return (
    <div className="absolute inset-0 z-40 grid place-items-center overflow-y-auto bg-black/80 p-3">
      <div className="pixel-frame flex max-w-lg flex-col items-center gap-4 bg-black p-4 text-center sm:p-6">{children}</div>
    </div>
  )
}

/**
 * @param {{ cast: object[], best: number, onFinish: (score: number) => void, onExit: () => void }} props
 */
function PartyRun({ cast, best, onFinish, onExit }) {
  const visible = usePageVisible()
  const { state, press, release, start, togglePause, nextLevel, restart } = usePartyRun({ visible })
  const playSound = useSoundEffects()
  const { reportGameResult } = useAchievements()
  const reducedMotion = prefersReducedMotion()
  const [bestAtStart, setBestAtStart] = useState(best)
  const castByName = new Map(cast.map((character) => [character.name, character]))
  const { phase, paused, events } = state
  // The main button of each menu gets keyboard focus (so Enter never hits EXIT by accident).
  const primaryRef = useRef(null)
  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true })
  }, [phase, paused])

  // Sounds for game events (the reducer counts them).
  useEffect(() => {
    if (events.pickup > 0) playSound('pickup')
  }, [events.pickup, playSound])
  useEffect(() => {
    if (events.deliver > 0) playSound('deliver')
  }, [events.deliver, playSound])
  useEffect(() => {
    if (events.hit + events.upset > 0) playSound('hit')
  }, [events.hit, events.upset, playSound])
  useEffect(() => {
    // Stars and prizes: levels finished so far, and whether no life was lost.
    if (['levelDone', 'won', 'over'].includes(phase)) reportGameResult('partyrun', { levelsDone: phase === 'won' ? LEVEL_COUNT : phase === 'levelDone' ? state.levelIndex + 1 : state.levelIndex, perfect: state.lives === START_LIVES })
    if (phase === 'levelDone') playSound('levelComplete')
    if (phase === 'won') playSound('chime')
    if (phase === 'over') playSound('gameOver')
    // Save the score once per finished run.
    if (phase === 'won' || phase === 'over') onFinish(state.score)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Keyboard. Capture phase: Escape pauses the game here before GameScreen
  // would close it (outside of a level, Escape still exits).
  useEffect(() => {
    function handleKeyDown(event) {
      const direction = MOVE_KEYS[event.key] ?? MOVE_KEYS[event.key.toLowerCase()]
      if (direction && phase === 'playing' && !paused) {
        event.preventDefault()
        if (!event.repeat) press(direction)
        return
      }
      if ((event.key === 'Escape' || event.key.toLowerCase() === 'p') && phase === 'playing') {
        event.preventDefault()
        event.stopPropagation()
        togglePause()
        return
      }
      const onButton = event.target instanceof HTMLElement && event.target.closest('button')
      if (event.key === 'Enter' && !onButton) {
        if (phase === 'intro') start()
        if (phase === 'levelDone') nextLevel()
      }
    }
    function handleKeyUp(event) {
      const direction = MOVE_KEYS[event.key] ?? MOVE_KEYS[event.key.toLowerCase()]
      if (direction) release(direction)
    }
    // Switching windows while holding a key: stop walking.
    const releaseAll = () => release()
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', releaseAll)
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', releaseAll)
    }
  }, [phase, paused, press, release, start, togglePause, nextLevel])

  function playAgain() {
    setBestAtStart(Math.max(bestAtStart, state.score))
    restart()
  }

  if (phase === 'over' || phase === 'won') {
    return (
      <div className="relative m-auto w-full max-w-xl px-4">
        <GameOver
          won={phase === 'won'}
          wonText="EVERY TABLE GOT CAKE!"
          reason={LOST_REASONS[state.lostReason]}
          score={state.score}
          best={bestAtStart}
          onPlayAgain={playAgain}
          onExit={onExit}
        >
          {phase === 'won' && state.breakdown && (
            <p className="font-display text-xl text-stone-300">
              Lives left: {state.lives} · Life bonus +{state.breakdown.lifeBonus} · Time bonus +{state.breakdown.timeBonus}
            </p>
          )}
        </GameOver>
        {/* The ending: a very short glitch with two words, once (reduced motion: plain text) */}
        {phase === 'won' &&
          (reducedMotion ? (
            <p className="text-center font-pixel text-[10px] text-stone-500">SAVE THEM</p>
          ) : (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid animate-flash-once place-items-center bg-black/90">
              <GlitchText text="SAVE THEM" className="text-6xl sm:text-8xl" />
            </div>
          ))}
      </div>
    )
  }

  const { breakdown } = state

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col items-center gap-2 px-3 py-2">
      <PartyRunHud state={state} />

      {/* Map + touch controls. Landscape touch screens (a phone on its side) put the
          D-pad next to the map, because there is no room for it below. */}
      <div className="flex w-full flex-col items-center gap-2 landscape:pointer-coarse:flex-row landscape:pointer-coarse:justify-center landscape:pointer-coarse:gap-4">
      {/* The map keeps its 24:14 shape and fits the free height (portrait touch: minus the D-pad below it;
          landscape touch: minus the D-pad column next to it) */}
      <div className="relative w-[min(100%,calc((var(--app-h)-10rem)*24/14))] portrait:pointer-coarse:w-[min(100%,calc((var(--app-h)-22rem)*24/14))] landscape:pointer-coarse:w-[min(calc(100%-12rem),calc((var(--app-h)-8rem)*24/14))]">
        <PartyRunMap state={state} castByName={castByName} />

        {phase === 'intro' && (
          <Overlay>
            <PixelBanner text="PARTY RUN" tone="info" />
            <p className="font-display text-xl text-stone-200">Bring cake to every party table before the children get upset.</p>
            <Controls />
            <button ref={primaryRef} data-autofocus type="button" onClick={start} className={BUTTON_PIXEL_GO}>
              Start ▶
            </button>
          </Overlay>
        )}

        {phase === 'playing' && paused && (
          <Overlay>
            <PixelBanner text="PAUSED" tone="info" />
            <Controls />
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
          </Overlay>
        )}

        {phase === 'levelDone' && breakdown && (
          <Overlay>
            <PixelBanner text="LEVEL COMPLETE" tone="good" />
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 font-pixel text-[10px] sm:text-xs">
              <dt className="text-right text-stone-500">CAKES</dt>
              <dd className="text-left">{breakdown.deliveries}</dd>
              <dt className="text-right text-stone-500">DELIVERIES</dt>
              <dd className="text-left">+{breakdown.deliveryPoints}</dd>
              <dt className="text-right text-stone-500">TIME BONUS</dt>
              <dd className="text-left">+{breakdown.timeBonus}</dd>
              <dt className="text-right text-stone-500">SCORE</dt>
              <dd className="text-left text-spotlight">{formatScore(state.score)}</dd>
            </dl>
            <button ref={primaryRef} type="button" onClick={nextLevel} className={BUTTON_PIXEL_GO}>
              Level {state.levelIndex + 2} of {LEVEL_COUNT} ▶
            </button>
          </Overlay>
        )}
      </div>

      <div className="flex flex-col items-center gap-2">
        <DPad onPress={press} onRelease={release} />
        {/* Touch screens have no P/Esc key, so they get a Pause button */}
        {phase === 'playing' && !paused && (
          <button type="button" onClick={togglePause} className={`${BUTTON_PIXEL} hidden pointer-coarse:inline-flex`}>
            ❚❚ Pause
          </button>
        )}
      </div>
      </div>

      {/* Deliveries, hits and level events for screen readers */}
      <p aria-live="polite" className="sr-only">
        {state.message}
      </p>
    </div>
  )
}

export default PartyRun
