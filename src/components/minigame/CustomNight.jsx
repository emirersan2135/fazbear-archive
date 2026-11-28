// Game 4, "Custom Night": choose four animatronics and their AI levels, then
// watch five nights play out with dice. The simulation lives in useCustomNight;
// this file is the setup, the night view, the door roll and the results.
//
// A note from me: FNaF 1's Custom Night lets you set each animatronic's AI
// from 0 to 20. In the game the AI really works like dice: at regular moments
// every animatronic rolls against its level, and a lower roll means it moves.
// I rebuilt that as a small simulation and added my own dice rule for the
// door: on Night N you must roll at least N on a six-sided die.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useCustomNight } from '../../hooks/useCustomNight.js'
import { useSoundEffects } from '../../hooks/useSoundEffects.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import { usePageVisible } from '../../hooks/usePageVisible.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { DEFAULT_PICKS, NIGHT_COUNT, encodeResult, hourLabel, requiredRoll } from '../../utils/customNight.js'
import ApiImage from '../common/ApiImage.jsx'
import { BUTTON_PIXEL, BUTTON_PIXEL_ALARM, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'
import GameHeader from './GameHeader.jsx'
import GameOver from './GameOver.jsx'
import PixelBanner from './PixelBanner.jsx'
import PixelDie from './PixelDie.jsx'
import CustomNightMap from './CustomNightMap.jsx'
import CustomNightSetup from './CustomNightSetup.jsx'

const ROLL_ANIMATION_MS = 600

/**
 * @param {{ cast: object[], best: number, onFinish: (score: number) => void, onExit: () => void }} props
 */
function CustomNight({ cast, best, onFinish, onExit }) {
  const castByName = useMemo(() => new Map(cast.map((character) => [character.name, character])), [cast])
  const visible = usePageVisible()
  const { state, start, defendDoor, nextNight, setSpeed, togglePause, backToSetup } = useCustomNight({ visible })
  const playSound = useSoundEffects()
  const { reportGameResult } = useAchievements()
  const reducedMotion = prefersReducedMotion()
  const [bestAtStart, setBestAtStart] = useState(best)
  // The setup the player is editing (kept when playing again).
  const [slots, setSlots] = useState(() =>
    DEFAULT_PICKS.map((name) => ({ name: castByName.has(name) ? name : cast[0]?.name, ai: 5 })),
  )
  const [rolling, setRolling] = useState(false)
  const rollTimer = useRef(null)
  const primaryRef = useRef(null)
  const { phase } = state
  const totalAi = state.picks.reduce((sum, pick) => sum + pick.ai, 0)
  const result = encodeResult(state.nightsSurvived, totalAi)

  useEffect(() => () => clearTimeout(rollTimer.current), [])
  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true })
  }, [phase])
  useEffect(() => {
    if (state.lastRoll) playSound(state.lastRoll.ok ? 'correct' : 'wrong')
  }, [state.lastRoll, playSound])
  useEffect(() => {
    // Stars and prizes: nights survived so far and the chosen AI levels.
    if (['nightDone', 'won', 'over'].includes(phase)) reportGameResult('custom', { nights: state.nightsSurvived, ais: state.picks.map((pick) => pick.ai) })
    if (phase === 'defend') playSound('footsteps')
    if (phase === 'nightDone') playSound('chime')
    if (phase === 'won') playSound('chime')
    if (phase === 'over') playSound('gameOver')
    if (phase === 'won' || phase === 'over') onFinish(result)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // P pauses during a night (Escape still exits).
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key.toLowerCase() === 'p' && (phase === 'night' || phase === 'defend')) togglePause()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, togglePause])

  function startNights() {
    start(slots.map((slot) => ({ name: slot.name, displayName: castByName.get(slot.name)?.displayName ?? slot.name, ai: slot.ai })))
  }

  // The die "rolls" for a moment, then the hook rolls it for real (rollDie(6)).
  function rollForDoor() {
    if (rolling) return
    setRolling(true)
    rollTimer.current = setTimeout(() => {
      setRolling(false)
      defendDoor()
    }, ROLL_ANIMATION_MS)
  }

  function playAgain() {
    setBestAtStart(Math.max(bestAtStart, result))
    backToSetup()
  }

  if (phase === 'setup') {
    return <CustomNightSetup slots={slots} onSlotsChange={setSlots} cast={cast} best={best} onStart={startNights} />
  }

  const caughtPick = state.caught ? state.picks[state.caught.slot] : null
  const caughtCharacter = caughtPick ? castByName.get(caughtPick.name) : null
  // Mild jumpscare: the API image with static for a moment (reduced motion: a red flash).
  const jumpscare =
    caughtCharacter &&
    (reducedMotion ? (
      <div key={state.caught.key} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 animate-fade-out bg-alarm/50" />
    ) : (
      <div key={state.caught.key} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 grid animate-scare place-items-center bg-black">
        <ApiImage path={caughtCharacter.img} alt="" aspect="none" fit="contain" className="h-full w-full" />
        <div className="tv-static absolute inset-[-10%] animate-noise" />
      </div>
    ))

  if (phase === 'over' || phase === 'won') {
    return (
      <div className="m-auto w-full max-w-xl px-4">
        {jumpscare}
        <GameOver
          won={phase === 'won'}
          wonText="5/5 NIGHTS – YOU SURVIVED THE WEEK!"
          reason={`NIGHT ${state.night} LOST`}
          score={result}
          best={bestAtStart}
          onPlayAgain={playAgain}
          onExit={onExit}
        >
          <p aria-live="polite" className="font-display text-xl text-stone-300">
            You survived {state.nightsSurvived} {state.nightsSurvived === 1 ? 'night' : 'nights'} · Doors slammed: {state.doorsSlammed}
            <br />
            AI: {state.picks.map((pick) => `${pick.displayName} ${pick.ai}`).join(' · ')}
          </p>
        </GameOver>
      </div>
    )
  }

  const atDoor = phase === 'defend' ? state.picks[state.atDoor[0]] : null

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-3 py-3">
      <GameHeader
        items={[
          { label: 'NIGHT', value: `${state.night}/${NIGHT_COUNT}` },
          { label: 'TIME', value: hourLabel(state.opportunity) },
          { label: 'DOOR ROLL', value: `≥ ${requiredRoll(state.night)}` },
          { label: 'SLAMMED', value: state.doorsSlammed },
        ]}
      />

      <div className="grid gap-4 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="flex flex-col items-center gap-3">
          <CustomNightMap picks={state.picks} positions={state.positions} castByName={castByName} />

          {/* Speed and pause */}
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Simulation speed">
            {[1, 2].map((speed) => (
              <button
                key={speed}
                type="button"
                aria-pressed={state.speed === speed}
                onClick={() => setSpeed(speed)}
                className={state.speed === speed ? BUTTON_PIXEL_GO : BUTTON_PIXEL}
              >
                {speed}×
              </button>
            ))}
            <button type="button" aria-pressed={state.paused} onClick={togglePause} className={BUTTON_PIXEL}>
              {state.paused ? 'Resume' : 'Pause'}
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          {/* The door roll, or the 6 AM screen */}
          {atDoor && (
            <div className="pixel-frame flex flex-col items-center gap-3 bg-black p-4 text-center">
              <PixelBanner text={`${atDoor.displayName.toUpperCase()} IS AT THE DOOR!`} tone="bad" size="sm" />
              <PixelDie value={state.lastRoll?.value ?? null} rolling={rolling} />
              <p className="font-display text-xl text-stone-300">
                Night {state.night}: you need {requiredRoll(state.night)} or more.
              </p>
              <button ref={primaryRef} type="button" onClick={rollForDoor} disabled={rolling || state.paused} className={BUTTON_PIXEL_ALARM}>
                Roll to close the door
              </button>
            </div>
          )}
          {phase === 'nightDone' && (
            <div className="pixel-frame flex flex-col items-center gap-3 bg-black p-4 text-center">
              <PixelBanner text={`6 AM – NIGHT ${state.night} COMPLETE`} tone="good" size="sm" />
              <p className="font-display text-xl text-stone-300">
                Next: Night {state.night + 1}, the door roll must be {requiredRoll(state.night + 1)} or more.
              </p>
              <button ref={primaryRef} type="button" onClick={nextNight} className={BUTTON_PIXEL_GO}>
                Start night {state.night + 1} ▶
              </button>
            </div>
          )}

          {/* The 8-bit log, newest first */}
          <ol className="h-64 overflow-y-auto border-2 border-stage-700 bg-black p-3 font-display text-lg leading-snug" aria-label="Night log">
            {state.log.map((entry) => (
              <li key={entry.id} className={entry.text.startsWith('DOOR SLAMMED') ? 'text-monitor' : entry.text.startsWith('—') ? 'text-spotlight' : 'text-stone-300'}>
                {entry.text}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Dice rolls, doors and nights for screen readers */}
      <p aria-live="polite" className="sr-only">
        {state.lastRoll ? `Rolled ${state.lastRoll.value}. ` : ''}
        {state.message}
      </p>
    </div>
  )
}

export default CustomNight
