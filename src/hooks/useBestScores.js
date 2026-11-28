// useBestScores: the best score of every arcade game, saved in the browser
// (localStorage, one key per game: "fazbear-minigame-<game>-best:v1").
// One hook owns all four values, so the cabinet screens (HI-SCORE) update the
// moment a game ends.
import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

const bestKey = (game) => `fazbear-minigame-${game}-best:v1`
// Only a whole number >= 0 is a valid stored score.
const validateScore = (value) => (Number.isInteger(value) && value >= 0 ? value : undefined)

/**
 * @returns {{ scores: Record<'partyrun' | 'doors' | 'whack' | 'custom', number>, submit: (game: string, score: number) => void }}
 */
export function useBestScores() {
  // Four explicit calls (hooks must not be called in a loop).
  const [partyrun, setPartyrun] = useLocalStorage(bestKey('partyrun'), 0, validateScore)
  const [doors, setDoors] = useLocalStorage(bestKey('doors'), 0, validateScore)
  const [whack, setWhack] = useLocalStorage(bestKey('whack'), 0, validateScore)
  const [custom, setCustom] = useLocalStorage(bestKey('custom'), 0, validateScore)

  const scores = useMemo(() => ({ partyrun, doors, whack, custom }), [partyrun, doors, whack, custom])

  // Keeps the higher of the old best and the new score.
  const submit = useCallback(
    (game, score) => {
      const setters = { partyrun: setPartyrun, doors: setDoors, whack: setWhack, custom: setCustom }
      const value = Math.max(0, Math.floor(score))
      setters[game]?.((previous) => Math.max(previous, value))
    },
    [setPartyrun, setDoors, setWhack, setCustom],
  )

  return { scores, submit }
}
