// Game 1, "Who's in the Dark?": a Main Cast character as a black pixel
// silhouette (its API image with brightness(0)), four names, eight seconds.
// The rules live in useSilhouetteQuiz; this file is only the screen.
// Keyboard: 1-4 answer, Enter continues.
//
// A note from me: in the games you mostly see the animatronics as dark shapes
// against the light: someone standing in the lit hallway, or caught in the
// flashlight beam. So the silhouette stands in front of a warm light here, and
// only lights up into the real character once you have answered.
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

// Thin cold rim light: drop-shadow follows the transparent outline of the image,
// so the black shape keeps a readable edge even over the darker parts of the light.
// The same filter list in both states, so the browser can animate between them.
// (Written out in full: Tailwind only generates classes it can find as plain text.)
const HIDDEN_FILTER =
  '[filter:brightness(0)_drop-shadow(0_0_1px_rgb(210_230_255/0.95))_drop-shadow(0_0_2px_rgb(150_190_255/0.55))]'
const REVEALED_FILTER =
  '[filter:brightness(1)_drop-shadow(0_0_1px_rgb(210_230_255/0.95))_drop-shadow(0_0_2px_rgb(150_190_255/0.55))]'

/** Lit backdrop: a warm spotlight, bright in the middle and black at the edges. */
function LitBackdrop() {
  return (
    <span aria-hidden="true" className="absolute inset-0">
      <span className="absolute inset-0 bg-[radial-gradient(ellipse_48%_58%_at_50%_48%,#fff3dc_0%,#f6d39a_28%,#c07a35_52%,#3b1c0a_74%,#000_92%)]" />
      {/* Now and then the light dips a little (never with reduced motion) */}
      <span className="absolute inset-0 opacity-40">
        <span className="absolute inset-0 bg-black opacity-0 motion-safe:animate-light-dip" />
      </span>
      <span className="scanlines absolute inset-0 opacity-60" />
      <span className="absolute inset-0 shadow-[inset_0_0_60px_30px_rgb(0_0_0/0.9)]" />
    </span>
  )
}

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
    // Fills the game screen: HUD, the lit stage (takes the free height), names, continue.
    <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center gap-3 px-4 py-3">
      <GameHeader
        items={[
          { label: 'ROUND', value: `${round + 1}/${QUIZ_ROUNDS}` },
          { label: 'SCORE', value: formatScore(state.score) },
          { label: 'LIVES', value: <Lives lives={state.lives} max={QUIZ_LIVES} /> },
          { label: 'STREAK', value: `x${multiplier}` },
        ]}
      />

      {/* Time left in this round */}
      <div className="h-2 w-full max-w-md shrink-0 border border-stage-600 bg-stage-900" aria-hidden="true">
        <div
          className={`h-full transition-[width] duration-100 ease-linear ${state.remaining < 2500 ? 'bg-alarm' : 'bg-monitor'}`}
          style={{ width: `${(state.remaining / ROUND_MS) * 100}%` }}
        />
      </div>

      {/* The stage: the silhouette in front of the light (it lights up when answered) */}
      <div className="relative min-h-44 w-full flex-1 overflow-hidden border-2 border-stage-700">
        <LitBackdrop />
        <PixelatedImage
          key={character.id}
          path={character.img}
          width={40}
          label={answered ? character.displayName : 'A mystery animatronic in the dark'}
          className={`absolute inset-0 m-auto h-[86%] w-auto max-w-[90%] transition-[filter] duration-500 ${answered ? REVEALED_FILTER : HIDDEN_FILTER}`}
        />
        {answered && outcome !== 'correct' && (
          <div key={`flash-${round}`} aria-hidden="true" className="pointer-events-none fixed inset-0 bg-alarm/40 animate-fade-out" />
        )}

        {/* Result of the round, over the bottom of the stage */}
        {answered && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 bg-black/75 px-2 py-2 text-center">
            <PixelBanner
              text={outcome === 'correct' ? `${OUTCOME_TEXT.correct} +${state.lastPoints}` : OUTCOME_TEXT[outcome]}
              tone={outcome === 'correct' ? 'good' : 'bad'}
              size="sm"
            />
            <p className="font-display text-lg leading-tight text-stone-200 sm:text-xl">
              It was <span className="text-spotlight">{character.displayName}</span>
              {game && <> · {game}</>}
            </p>
          </div>
        )}
      </div>

      {/* Four names; the number keys 1-4 work too */}
      <div ref={optionsRef} className="grid w-full max-w-xl shrink-0 grid-cols-2 gap-2">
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

      {/* The space is kept free, so the layout does not jump when the button appears */}
      <div className="flex min-h-11 shrink-0 items-center">
        {answered && (
          <button ref={continueRef} type="button" onClick={next} className={BUTTON_PIXEL_GOLD}>
            {state.lives <= 0 || round + 1 >= QUIZ_ROUNDS ? 'See result' : 'Next round'} ▶
          </button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </div>
  )
}

export default WhosInTheDark
