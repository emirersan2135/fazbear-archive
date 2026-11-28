// Easter egg: once per browser session, a 1 in 8 chance that a faint Golden
// Freddy fades in at a random corner a few seconds after the site loads.
// Clicking him starts a short jumpscare ("IT'S ME") and he is gone for the rest
// of the session. Testing: add ?golden=1 to the URL and he always appears.
//
// A note from me: in the first FNaF game, Golden Freddy is a rare and
// mysterious appearance, almost like a hallucination. He can suddenly appear in
// your office, and "IT'S ME" is one of the most recognizable messages of the
// whole series. I wanted the archive to have its own rare Golden Freddy: most
// visitors will never see him, and the ones who click him get a small scare.
import { useEffect, useState } from 'react'
import { getAllCharacters, getImageUrls } from '../../services/api.js'
import { pickMainCast } from '../../utils/mainCast.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { useFetch } from '../../hooks/useFetch.js'
import GoldenFreddyJumpscare from './GoldenFreddyJumpscare.jsx'
import { pickRandom } from '../../utils/random.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'

const STORAGE_KEY = 'fazbear-golden-freddy:v1' // "rolled" or "dismissed"
const CHANCE = 1 / 8
const APPEAR_DELAY_MS = 4000

// Top corners and the middle of the sides only: a fixed image in a bottom corner
// would cover the footer links when the page is scrolled to the end.
const CORNER_CLASSES = ['top-20 left-3', 'top-20 right-3', 'top-1/2 left-3', 'top-1/2 right-3']

// Jumpscare timeline: each phase -> [next phase, how long this phase lasts in ms].
// About 2.5-2.8 seconds in total.
const PHASE_STEPS = {
  normal: { face: ['static', 800], static: ['text', 500], text: ['fading', 1200], fading: ['done', 300] },
  reduced: { face: ['text', 1000], text: ['fading', 1200], fading: ['done', 300] },
}

function readSessionFlag() {
  try {
    return sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function writeSessionFlag(value) {
  try {
    sessionStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Storage unavailable: worst case he can appear again after a reload.
  }
}

// The decision is made once per page load and remembered in this variable, so
// React StrictMode (which runs some code twice in development) can't roll twice.
let appearDecision = null

function shouldAppear() {
  if (appearDecision !== null) return appearDecision

  if (new URLSearchParams(window.location.search).get('golden') === '1') {
    appearDecision = true // forced for demos and testing
  } else if (readSessionFlag() !== null) {
    appearDecision = false // already rolled (or clicked) in this session
  } else {
    writeSessionFlag('rolled')
    appearDecision = Math.random() < CHANCE
  }
  return appearDecision
}

function GoldenFreddyEasterEgg() {
  const { unlock } = useAchievements()
  const [appears] = useState(shouldAppear)
  const [corner] = useState(() => pickRandom(CORNER_CLASSES))
  const [delayOver, setDelayOver] = useState(false)
  const [urlIndex, setUrlIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)
  // The whole click sequence is this one value:
  // "idle" (corner image) -> "face" -> "static" -> "text" -> "fading" -> "done"
  const [phase, setPhase] = useState('idle')

  const reducedMotion = prefersReducedMotion()

  // Only fetch when he is going to appear. Both calls use the API cache.
  const { data: goldenFreddy } = useFetch(
    (signal) =>
      appears
        ? getAllCharacters({ signal }).then(
            (all) => pickMainCast(all).find((c) => c.name.toLowerCase() === 'golden freddy') ?? null,
          )
        : Promise.resolve(null),
    [appears],
  )

  // Wait a few seconds before fading in at the corner.
  useEffect(() => {
    if (!appears) return undefined
    const timeoutId = setTimeout(() => setDelayOver(true), APPEAR_DELAY_MS)
    return () => clearTimeout(timeoutId)
  }, [appears])

  // Timer chain: each phase schedules the next one. The cleanup clears the
  // pending timer on every phase change and on unmount.
  useEffect(() => {
    const step = PHASE_STEPS[reducedMotion ? 'reduced' : 'normal'][phase]
    if (!step) return undefined // "idle" and "done" have no timer
    const [nextPhase, durationMs] = step
    const timeoutId = setTimeout(() => setPhase(nextPhase), durationMs)
    return () => clearTimeout(timeoutId)
  }, [phase, reducedMotion])

  // Escape ends the jumpscare early.
  const jumpscareActive = phase !== 'idle' && phase !== 'done'
  useEffect(() => {
    if (!jumpscareActive) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') setPhase('done')
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [jumpscareActive])

  function handleClick() {
    unlock('golden') // "IT'S ME" star
    writeSessionFlag('dismissed') // never again this session
    setPhase('face')
  }

  // Any problem (no data, no image) -> render nothing. Never an error for an easter egg.
  const urls = goldenFreddy ? getImageUrls(goldenFreddy.img) : []
  const src = urls[urlIndex]
  const showCorner = appears && delayOver && phase === 'idle' && Boolean(src)

  return (
    <>
      {/* Screen readers hear "It's me." once, when the text phase starts */}
      <div aria-live="polite" className="sr-only">
        {phase === 'text' || phase === 'fading' ? "It's me." : ''}
      </div>

      {showCorner && (
        <button
          type="button"
          aria-label="Golden Freddy?"
          onClick={handleClick}
          className={`fixed ${corner} z-40 rounded transition-opacity duration-2000 hover:opacity-50 focus-visible:opacity-60 focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none ${
            loaded ? 'opacity-25' : 'opacity-0'
          }`}
        >
          <img
            src={src}
            alt=""
            className="h-24 w-auto sm:h-32"
            onLoad={() => setLoaded(true)}
            // Try the next URL; after the last one `src` is undefined and nothing renders.
            onError={() => setUrlIndex((index) => index + 1)}
          />
        </button>
      )}

      {/* Same src as the corner image: already in the browser cache, so it shows instantly */}
      {jumpscareActive && src && <GoldenFreddyJumpscare phase={phase} src={src} reducedMotion={reducedMotion} />}
    </>
  )
}

export default GoldenFreddyEasterEgg
