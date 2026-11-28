// Stars (achievements) and arcade prizes, shared by the whole site and saved
// in the browser:
//   "fazbear-stars:v1"  -> { unlocked: [...ids], cameras: [...ids], defenses: [...ids] }
//   "fazbear-prizes:v1" -> [...prize ids]
// Features call one function (unlock, visitCamera, recordDefense,
// reportGameResult); this context decides what is new and puts a toast for
// every new star or prize into one queue (AchievementToast shows them one by one).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { ACHIEVEMENTS, ACHIEVEMENT_IDS, DEFENSE_IDS, MAIN_CAMERA_IDS, isArcadeWin } from '../utils/achievements.js'
import { PRIZES, PRIZE_IDS, prizesForResult } from '../utils/prizes.js'

const AchievementsContext = createContext(null)

const EMPTY_STARS = { unlocked: [], cameras: [], defenses: [] }

// Only known ids survive (old or edited storage can never break the site).
const keepKnown = (list, known) => (Array.isArray(list) ? [...new Set(list.filter((id) => known.includes(id)))] : [])
function validateStars(stored) {
  if (!stored || typeof stored !== 'object') return undefined
  return {
    unlocked: keepKnown(stored.unlocked, ACHIEVEMENT_IDS),
    cameras: keepKnown(stored.cameras, MAIN_CAMERA_IDS),
    defenses: keepKnown(stored.defenses, DEFENSE_IDS),
  }
}
const validatePrizes = (stored) => (Array.isArray(stored) ? keepKnown(stored, PRIZE_IDS) : undefined)

/** @param {{ children: import('react').ReactNode }} props */
export function AchievementsProvider({ children }) {
  const [stars, setStars] = useLocalStorage('fazbear-stars:v1', EMPTY_STARS, validateStars)
  const [prizes, setPrizes] = useLocalStorage('fazbear-prizes:v1', [], validatePrizes)
  const [toasts, setToasts] = useState([]) // [{ key, kind: 'star' | 'prize', title }]

  // The latest saved values, updated at once by the functions below, so two
  // calls in the same moment never unlock (and announce) the same thing twice.
  const latest = useRef({ stars, prizes })
  useEffect(() => {
    latest.current = { stars, prizes }
  }, [stars, prizes])

  const toastKey = useRef(0)
  const enqueueToast = useCallback((kind, title) => {
    toastKey.current += 1
    const toast = { key: toastKey.current, kind, title }
    setToasts((queue) => [...queue, toast])
  }, [])
  const dismissToast = useCallback(() => setToasts((queue) => queue.slice(1)), [])

  // Saves new star data and announces newly unlocked stars.
  const saveStars = useCallback(
    (nextStars) => {
      const before = latest.current.stars.unlocked
      latest.current = { ...latest.current, stars: nextStars }
      setStars(nextStars)
      for (const id of nextStars.unlocked.filter((unlockedId) => !before.includes(unlockedId))) {
        enqueueToast('star', ACHIEVEMENTS.find((achievement) => achievement.id === id).title)
      }
    },
    [setStars, enqueueToast],
  )

  /** Unlocks a star (nothing happens if it is already unlocked). */
  const unlock = useCallback(
    (id) => {
      const current = latest.current.stars
      if (!ACHIEVEMENT_IDS.includes(id) || current.unlocked.includes(id)) return
      saveStars({ ...current, unlocked: [...current.unlocked, id] })
    },
    [saveStars],
  )

  // Adds `value` to one of the tracked lists; unlocks `starId` when the list is complete.
  const track = useCallback(
    (listName, value, allValues, starId) => {
      const current = latest.current.stars
      if (!allValues.includes(value) || current[listName].includes(value)) return
      const list = [...current[listName], value]
      const complete = allValues.every((item) => list.includes(item))
      const unlocked = complete && !current.unlocked.includes(starId) ? [...current.unlocked, starId] : current.unlocked
      saveStars({ ...current, [listName]: list, unlocked })
    },
    [saveStars],
  )

  /** A main section was visited (camera id "01"-"06"). */
  const visitCamera = useCallback((cameraId) => track('cameras', cameraId, MAIN_CAMERA_IDS, 'cameras'), [track])
  /** A defense was used ("mask", "flashlight" or "musicBox"). */
  const recordDefense = useCallback((defenseId) => track('defenses', defenseId, DEFENSE_IDS, 'defense'), [track])

  /** A minigame ended: maybe the "arcade" star, maybe prizes. */
  const reportGameResult = useCallback(
    (game, result) => {
      if (isArcadeWin(game, result)) unlock('arcade')
      const owned = latest.current.prizes
      const newPrizes = prizesForResult(game, result).filter((id) => !owned.includes(id))
      if (newPrizes.length === 0) return
      const nextPrizes = [...owned, ...newPrizes]
      latest.current = { ...latest.current, prizes: nextPrizes }
      setPrizes(nextPrizes)
      for (const id of newPrizes) enqueueToast('prize', `${PRIZES.find((prize) => prize.id === id).plush} plush`)
    },
    [unlock, setPrizes, enqueueToast],
  )

  const resetAchievements = useCallback(() => {
    latest.current = { ...latest.current, stars: EMPTY_STARS }
    setStars(EMPTY_STARS)
  }, [setStars])
  const resetPrizes = useCallback(() => {
    latest.current = { ...latest.current, prizes: [] }
    setPrizes([])
  }, [setPrizes])

  const value = useMemo(
    () => ({
      achievements: ACHIEVEMENTS.map((achievement) => ({ ...achievement, unlocked: stars.unlocked.includes(achievement.id) })),
      unlockedCount: stars.unlocked.length,
      total: ACHIEVEMENTS.length,
      prizes: PRIZES.map((prize) => ({ ...prize, won: prizes.includes(prize.id) })),
      prizeCount: prizes.length,
      unlock,
      visitCamera,
      recordDefense,
      reportGameResult,
      resetAchievements,
      resetPrizes,
      toasts,
      dismissToast,
    }),
    [stars, prizes, unlock, visitCamera, recordDefense, reportGameResult, resetAchievements, resetPrizes, toasts, dismissToast],
  )
  return <AchievementsContext.Provider value={value}>{children}</AchievementsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAchievements() {
  const context = useContext(AchievementsContext)
  if (context === null) throw new Error('useAchievements() must be used inside <AchievementsProvider> (see main.jsx).')
  return context
}
