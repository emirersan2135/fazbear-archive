// useSilhouetteQuiz: the rules of "Who's in the Dark?" as a pure reducer plus a
// small hook that runs the round timer. The UI (WhosInTheDark.jsx) only reads
// the state and calls answer / next / restart.
//
// Rules: 10 rounds, 3 lives, 8 s per round. Correct = 100 + time bonus (up to
// 100), times the streak multiplier (x2 after 3 correct in a row, x3 after 6).
// Wrong or time out = -1 life and the streak resets.
import { useCallback, useEffect, useReducer } from 'react'
import { sample, shuffle } from '../utils/random.js'

export const QUIZ_ROUNDS = 10
export const QUIZ_LIVES = 3
export const ROUND_MS = 8000
const TICK_MS = 100

// Characters left out of this game. Their API images have no (or almost no)
// transparent background, so brightness(0) turns them into a plain black box
// instead of a shape, which is not a fair puzzle. Burntrap's image does not
// load at all. Found by checking the alpha channel of all 53 Main Cast images
// (28.11.2026). A fixed list is simpler and more reliable than measuring every
// image in the browser; the other 42 are plenty for 10 rounds without repeats.
const NO_SILHOUETTE = new Set([
  'Shadow Freddy',
  'Nightmare Freddy',
  'Nightmare Bonnie',
  'Nightmare Chica',
  'Nightmare Fredbear',
  'Nightmare',
  'Circus Baby',
  'Scrap Baby',
  'Molten Freddy',
  'Roxanne Wolf',
  'Burntrap',
])

/** The characters that make a readable silhouette (API names, see above). */
export const getQuizPool = (cast) => cast.filter((character) => !NO_SILHOUETTE.has(character.name))

/**
 * All rounds of one game, decided up front (so the reducer stays pure):
 * 10 different characters, each with 4 shuffled, different display names.
 */
export function buildQuizRounds(cast, count = QUIZ_ROUNDS) {
  const pool = getQuizPool(cast)
  return sample(pool, count).map((character) => {
    const others = sample(
      pool.filter((other) => other.displayName !== character.displayName),
      3,
    )
    return { character, options: shuffle([character, ...others]).map((option) => option.displayName) }
  })
}

/** x1, then x2 after 3 correct answers in a row, x3 after 6. */
export const getMultiplier = (streak) => (streak >= 6 ? 3 : streak >= 3 ? 2 : 1)

function createState(rounds) {
  return {
    rounds,
    round: 0,
    lives: QUIZ_LIVES,
    score: 0,
    streak: 0,
    phase: 'question', // question | answered | over
    remaining: ROUND_MS,
    picked: null, // the chosen name, or null on time out
    outcome: null, // correct | wrong | timeout
    lastPoints: 0,
    won: false,
  }
}

// Answer (or time out) the current round.
function resolve(state, picked) {
  const { character } = state.rounds[state.round]
  if (picked === character.displayName) {
    const points = (100 + Math.round((state.remaining / ROUND_MS) * 100)) * getMultiplier(state.streak)
    return {
      ...state,
      phase: 'answered',
      picked,
      outcome: 'correct',
      lastPoints: points,
      score: state.score + points,
      streak: state.streak + 1,
    }
  }
  return {
    ...state,
    phase: 'answered',
    picked,
    outcome: picked === null ? 'timeout' : 'wrong',
    lastPoints: 0,
    lives: state.lives - 1,
    streak: 0,
  }
}

export function quizReducer(state, action) {
  switch (action.type) {
    case 'restart':
      return createState(action.rounds)
    case 'tick': {
      if (state.phase !== 'question') return state
      const remaining = state.remaining - action.dt
      return remaining <= 0 ? resolve({ ...state, remaining: 0 }, null) : { ...state, remaining }
    }
    case 'answer':
      return state.phase === 'question' ? resolve(state, action.option) : state
    case 'next':
      if (state.phase !== 'answered') return state
      if (state.lives <= 0) return { ...state, phase: 'over', won: false }
      if (state.round + 1 >= state.rounds.length) return { ...state, phase: 'over', won: true }
      return { ...state, round: state.round + 1, phase: 'question', remaining: ROUND_MS, picked: null, outcome: null }
    default:
      return state
  }
}

/**
 * @param {object[]} cast Main Cast characters (at least 4).
 * @param {{ paused: boolean }} options The timer stops while paused (tab hidden).
 */
export function useSilhouetteQuiz(cast, { paused }) {
  const [state, dispatch] = useReducer(quizReducer, cast, (initialCast) => createState(buildQuizRounds(initialCast)))

  // The round timer: one interval while a question is open and the game is not paused.
  const ticking = state.phase === 'question' && !paused
  useEffect(() => {
    if (!ticking) return undefined
    const intervalId = setInterval(() => dispatch({ type: 'tick', dt: TICK_MS }), TICK_MS)
    return () => clearInterval(intervalId)
  }, [ticking])

  const answer = useCallback((option) => dispatch({ type: 'answer', option }), [])
  const next = useCallback(() => dispatch({ type: 'next' }), [])
  const restart = useCallback(() => dispatch({ type: 'restart', rounds: buildQuizRounds(cast) }), [cast])

  return { state, current: state.rounds[state.round], answer, next, restart }
}
