// Game 2, "Door Duty": one short night in the site's own office. Animatronics
// (random Main Cast characters, API images) come to the left or right door;
// check with the LIGHT, close the DOOR in time, and do not run out of power.
// The rules and the game loop live in useDoorDuty; this file is only the screen.
//
// A note from me: the mechanic is inspired by FNaF 1, where you sit in the
// office from 12 AM to 6 AM and only have doors, lights and limited power to
// keep the animatronics out. I rebuilt it from scratch with my own code and
// the same office as the home page, as one short and fair night.
import { useEffect, useMemo, useState } from 'react'
import { useDoorDuty, formatHour, DUTY_LIVES, NIGHT_MS } from '../../hooks/useDoorDuty.js'
import { useSoundEffects } from '../../hooks/useSoundEffects.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import { usePageVisible } from '../../hooks/usePageVisible.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { formatScore } from '../../utils/arcadeGames.js'
import ApiImage from '../common/ApiImage.jsx'
import { BUTTON_PIXEL } from '../common/buttonStyles.js'
import OfficeDoorway from '../office/OfficeDoorway.jsx'
import DoorPanel from '../office/DoorPanel.jsx'
import GameHeader, { Lives } from './GameHeader.jsx'
import GameOver from './GameOver.jsx'

// Keyboard controls (also shown on screen).
const KEYS = { q: ['toggleLight', 'left'], a: ['toggleDoor', 'left'], p: ['toggleLight', 'right'], l: ['toggleDoor', 'right'] }
const CONTROL_BUTTONS = [
  { key: 'Q', label: 'Left light', action: 'toggleLight', side: 'left' },
  { key: 'A', label: 'Left door', action: 'toggleDoor', side: 'left' },
  { key: 'P', label: 'Right light', action: 'toggleLight', side: 'right' },
  { key: 'L', label: 'Right door', action: 'toggleDoor', side: 'right' },
]
const USAGE_COLORS = ['bg-monitor', 'bg-monitor', 'bg-spotlight', 'bg-alarm', 'bg-alarm']

/**
 * @param {{ cast: object[], best: number, onFinish: (score: number) => void, onExit: () => void }} props
 */
function DoorDuty({ cast, best, onFinish, onExit }) {
  const castNames = useMemo(() => cast.map((character) => character.displayName), [cast])
  const visible = usePageVisible()
  const { state, hour, toggleDoor, toggleLight, restart } = useDoorDuty(castNames, { paused: !visible })
  const playSound = useSoundEffects()
  const { reportGameResult } = useAchievements()
  const reducedMotion = prefersReducedMotion()
  const [bestAtStart, setBestAtStart] = useState(best)
  const actions = { toggleDoor, toggleLight }

  // Sounds for the moments of the night.
  useEffect(() => {
    playSound('start')
  }, [playSound])
  useEffect(() => {
    if (state.footsteps > 0) playSound('footsteps')
  }, [state.footsteps, playSound])
  useEffect(() => {
    if (state.safe > 0) playSound('correct')
  }, [state.safe, playSound])
  useEffect(() => {
    if (state.caught) playSound('wrong')
  }, [state.caught, playSound])
  useEffect(() => {
    if (state.phase === 'playing') return
    reportGameResult('doors', { won: state.phase === 'won', perfect: state.lives === DUTY_LIVES }) // stars and prizes
    playSound(state.phase === 'won' ? 'chime' : 'gameOver')
    onFinish(state.score)
    // Only once per finished night.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase])

  // Q / A / P / L
  useEffect(() => {
    function handleKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const control = KEYS[event.key.toLowerCase()]
      if (!control) return
      event.preventDefault()
      const [action, side] = control
      ;(action === 'toggleDoor' ? toggleDoor : toggleLight)(side)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [toggleDoor, toggleLight])

  function playAgain() {
    setBestAtStart(Math.max(bestAtStart, state.score))
    restart()
  }

  if (state.phase !== 'playing') {
    return (
      <div className="m-auto w-full max-w-xl px-4">
        <GameOver
          won={state.phase === 'won'}
          reason={state.lostReason === 'power' ? 'POWER OUT' : 'YOU WERE CAUGHT'}
          score={state.score}
          best={bestAtStart}
          onPlayAgain={playAgain}
          onExit={onExit}
        >
          <p aria-live="polite" className="font-display text-xl text-stone-300">
            Lives left: {state.lives} · Power left: {Math.round(state.power)}%
          </p>
        </GameOver>
      </div>
    )
  }

  const usage =
    1 + Number(state.doors.left) + Number(state.doors.right) + Number(state.lights.left) + Number(state.lights.right)
  const caughtCharacter = state.caught ? cast[state.caught.index] : null

  return (
    <div className="m-auto flex w-full flex-col items-center gap-3 px-3 py-3">
      <GameHeader
        items={[
          { label: 'TIME', value: formatHour(hour) },
          { label: 'POWER', value: `${Math.round(state.power)}%` },
          { label: 'LIVES', value: <Lives lives={state.lives} max={DUTY_LIVES} /> },
          { label: 'SCORE', value: formatScore(state.score) },
        ]}
      />

      {/* The office, as on the home page: 16:9, as big as the screen allows */}
      <div className="@container relative aspect-video w-[min(100%,calc((var(--app-h)-15rem)*16/9))] min-w-72 overflow-hidden border-2 border-stage-700 bg-[linear-gradient(180deg,#0a0908,#16130f_45%,#100d0b)]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[64%] h-[7%] bg-[conic-gradient(#5a1212_25%,#0b0b0b_0_50%,#5a1212_0_75%,#0b0b0b_0)] bg-size-[2.4cqw_2.4cqw]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[71%] bottom-0 bg-[conic-gradient(#26221e_25%,#121010_0_50%,#26221e_0_75%,#121010_0)] bg-size-[5cqw_5cqw]"
        />

        {['left', 'right'].map((side) => {
          const visitor = state.visitors[side]
          return (
            <OfficeDoorway
              key={side}
              side={side}
              // Only the LIGHT shows who is there; in the dark the doorway looks empty.
              occupants={
                visitor
                  ? [{ name: `visitor-${visitor.index}`, slot: 'front', character: cast[visitor.index], eyes: [], present: state.lights[side] }]
                  : []
              }
              lit={state.lights[side]}
              closed={state.doors[side]}
              reducedMotion={reducedMotion}
            />
          )
        })}
        {['left', 'right'].map((side) => (
          <DoorPanel
            key={side}
            side={side}
            doorClosed={state.doors[side]}
            lightOn={state.lights[side]}
            onToggleDoor={() => toggleDoor(side)}
            onToggleLight={() => toggleLight(side)}
          />
        ))}

        {/* The clock and the power meter in the middle */}
        <div className="absolute inset-x-[25%] top-[16%] flex flex-col items-center gap-[1.5cqw] text-center font-pixel">
          <p className="text-[4cqw] leading-none text-stone-100">{formatHour(hour)}</p>
          <div className="h-[1cqw] w-[40cqw] border border-stage-600 bg-stage-900" aria-hidden="true">
            <div className="h-full bg-spotlight" style={{ width: `${(state.elapsed / NIGHT_MS) * 100}%` }} />
          </div>
          <p className="text-[1.4cqw] leading-relaxed text-stone-300">
            Power left: <span className="text-monitor">{Math.round(state.power)}%</span>
          </p>
          <p className="flex items-center gap-[0.5cqw] text-[1.2cqw] text-stone-400">
            Usage:
            {[1, 2, 3, 4, 5].map((bar) => (
              <span
                key={bar}
                aria-hidden="true"
                className={`inline-block h-[1.6cqw] w-[0.9cqw] ${bar <= usage ? USAGE_COLORS[bar - 1] : 'bg-stage-700'}`}
              />
            ))}
            <span className="sr-only">{usage} of 5</span>
          </p>
          <p aria-live="polite" className="mt-[1cqw] min-h-[3cqw] text-[1.3cqw] leading-relaxed text-monitor">
            {state.message}
          </p>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_75%_at_50%_45%,transparent_40%,rgb(0_0_0/0.85)_100%)]" />

        {/* Mild jumpscare: the API image with a burst of static for a moment (reduced motion: a red flash) */}
        {caughtCharacter &&
          (reducedMotion ? (
            <div key={state.caught.key} aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 animate-fade-out bg-alarm/50" />
          ) : (
            <div key={state.caught.key} aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 grid animate-scare place-items-center bg-black">
              <ApiImage path={caughtCharacter.img} alt="" aspect="none" fit="contain" className="h-full w-1/2" />
              <div className="tv-static absolute inset-[-10%] animate-noise" />
            </div>
          ))}
      </div>

      {/* Big buttons for touch screens, with the keyboard keys (keys hidden on touch screens) */}
      <div className="grid w-full max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
        {CONTROL_BUTTONS.map((control) => {
          const on = control.action === 'toggleDoor' ? state.doors[control.side] : state.lights[control.side]
          return (
            <button
              key={control.key}
              type="button"
              aria-pressed={on}
              onClick={() => actions[control.action](control.side)}
              className={BUTTON_PIXEL}
            >
              <span className="text-stone-500 pointer-coarse:hidden">{control.key}</span> {control.label}
              <span aria-hidden="true" className={on ? 'text-monitor' : 'text-stage-600'}>
                ●
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default DoorDuty
