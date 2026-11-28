// Game 1, "Who's in the Dark?": a Main Cast character as a black pixel
// silhouette (its API image with brightness(0)), four names, eight seconds.
// The rules live in useSilhouetteQuiz; this file is only the screen.
// Keyboard: 1-4 answer, Enter continues.
import { useEffect, useRef, useState } from 'react'
import { useSilhouetteQuiz, getMultiplier, QUIZ_LIVES, QUIZ_ROUNDS, ROUND_MS } from '../../hooks/useSilhouetteQuiz.js'
import { useSoundEffects } from '../../hooks/useSoundEffects.js'
import { usePageVisible } from '../../hooks/usePageVisible.js'
import { getGameForCharacter } from '../../utils/mainCast.js'
import { formatScore } from '../../utils/arcadeGames.js'
import { BUTTON_PIXEL, BUTTON_PIXEL_ALARM, BUTTON_PIXEL_GO, BUTTON_PIXEL_GOLD } from '../common/buttonStyles.js'
import GameHeader, { Lives } from './GameHeader.jsx'
import GameOver from './GameOver.jsx'
import PixelBanner from './PixelBanner.jsx'
import PixelatedImage from './PixelatedImage.jsx'

const OUTCOME_TEXT = { correct: 'CORRECT!', wrong: 'WRONG!', timeout: "TIME'S UP!" }

/**
 * @param {{
 *   cast: object[],                  // Main Cast characters
 *   best: number,                    // best score so far
 *   onFinish: (score: number) => void, // saves the score (best score)
 *   onExit: () => void,
 * }} props
 */
function WhosInTheDark({ cast, best, onFinish, onExit }) {
  const visible = usePageVisible()
  const { state, current, answer, next, restart } = useSilhouetteQuiz(cast, { paused: !visible })
  const playSound = useSoundEffects()
  const [bestAtStart, setBestAtStart] = useState(best)
  const continueRef = useRef(null)
  const optionsRef = useRef(null)

  const { phase, outcome, round } = state
  const answered = phase === 'answered'

  // Sounds and saving the score when something happens (not on every tick).
  useEffect(() => {
    playSound('start')
  }, [playSound])
  useEffect(() => {
    if (outcome) playSound(outcome === 'correct' ? 'correct' : 'wrong')
  }, [outcome, round, playSound])
  useEffect(() => {
    if (phase !== 'over') return
    playSound(state.won ? 'chime' : 'gameOver')
    onFinish(state.score)
    // Only once per finished game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Keyboard focus follows the game: "Continue" after an answer, the first name in a new round.
  useEffect(() => {
    if (phase === 'answered') continueRef.current?.focus()
    if (phase === 'question') optionsRef.current?.querySelector('button')?.focus()
  }, [phase, round])

  // 1-4 answer, Enter continues (a focused button already handles its own Enter).
  useEffect(() => {
    function handleKey(event) {
      if (event.target instanceof HTMLElement && event.target.closest('button')) {
        if (event.key === 'Enter') return
      }
      if (phase === 'question' && ['1', '2', '3', '4'].includes(event.key)) answer(current.options[Number(event.key) - 1])
      else if (phase === 'answered' && event.key === 'Enter') next()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [phase, current, answer, next])

  function playAgain() {
    setBestAtStart(Math.max(bestAtStart, state.score))
    restart()
  }

  if (phase === 'over') {
    return (
      <div className="m-auto w-full max-w-xl px-4">
        <GameOver won={state.won} score={state.score} best={bestAtStart} onPlayAgain={playAgain} onExit={onExit}>
          <p aria-live="polite" className="font-display text-xl text-stone-300">
            {state.won ? 'You named every shadow before dawn.' : 'The dark got you.'}
          </p>
        </GameOver>
      </div>
    )
  }

  const { character, options } = current
  const multiplier = getMultiplier(state.streak)
  const game = getGameForCharacter(character.name)
  let status = `Round ${round + 1} of ${QUIZ_ROUNDS}. Who is in the dark?`
  if (answered) {
    status =
      outcome === 'correct'
        ? `Correct! It was ${character.displayName}. Plus ${state.lastPoints} points.`
        : `${OUTCOME_TEXT[outcome]} It was ${character.displayName}. ${state.lives} lives left.`
  }

  return (
    <div className="m-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-4">
      <GameHeader
        items={[
          { label: 'ROUND', value: `${round + 1}/${QUIZ_ROUNDS}` },
          { label: 'SCORE', value: formatScore(state.score) },
          { label: 'LIVES', value: <Lives lives={state.lives} max={QUIZ_LIVES} /> },
          { label: 'STREAK', value: `x${multiplier}` },
        ]}
      />

      {/* Time left in this round */}
      <div className="h-2 w-full max-w-md border border-stage-600 bg-stage-900" aria-hidden="true">
        <div
          className={`h-full transition-[width] duration-100 ease-linear ${state.remaining < 2500 ? 'bg-alarm' : 'bg-monitor'}`}
          style={{ width: `${(state.remaining / ROUND_MS) * 100}%` }}
        />
      </div>

      {/* The silhouette (lights up when answered) */}
      <div className="relative grid place-items-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgb(255_255_255/0.08),transparent_65%)]" aria-hidden="true" />
        <PixelatedImage
          key={character.id}
          path={character.img}
          width={40}
          label={answered ? character.displayName : 'A mystery animatronic in the dark'}
          className={`relative h-[min(38vh,300px)] w-auto motion-fade transition-[filter] duration-500 ${answered ? 'brightness-100' : 'brightness-0'}`}
        />
        {answered && outcome !== 'correct' && (
          <div key={`flash-${round}`} aria-hidden="true" className="pointer-events-none fixed inset-0 bg-alarm/40 animate-fade-out" />
        )}
      </div>

      {/* Result of the round */}
      <div className="flex min-h-16 flex-col items-center gap-2 text-center">
        {answered && (
          <>
            <PixelBanner
              text={outcome === 'correct' ? `${OUTCOME_TEXT.correct} +${state.lastPoints}` : OUTCOME_TEXT[outcome]}
              tone={outcome === 'correct' ? 'good' : 'bad'}
            />
            <p className="font-display text-xl text-stone-300">
              It was <span className="text-spotlight">{character.displayName}</span>
              {game && <> · {game}</>}
            </p>
          </>
        )}
      </div>

      {/* Four names; the number keys 1-4 work too */}
      <div ref={optionsRef} className="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option, index) => {
          // After the answer: the right name green, a wrong pick red.
          let variant = BUTTON_PIXEL
          if (answered && option === character.displayName) variant = BUTTON_PIXEL_GO
          else if (answered && option === state.picked) variant = BUTTON_PIXEL_ALARM
          return (
            <button
              key={option}
              type="button"
              onClick={() => answer(option)}
              // Not disabled (that would drop keyboard focus); the reducer ignores late answers.
              aria-disabled={answered || undefined}
              className={`${variant} justify-start`}
            >
              <span className="text-stone-500">{index + 1}</span> {option}
            </button>
          )
        })}
      </div>

      {answered && (
        <button ref={continueRef} type="button" onClick={next} className={BUTTON_PIXEL_GOLD}>
          {state.lives <= 0 || round + 1 >= QUIZ_ROUNDS ? 'See result' : 'Next round'} ▶
        </button>
      )}

      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  )
}

export default WhosInTheDark
