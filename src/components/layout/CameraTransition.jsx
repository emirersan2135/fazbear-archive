// Camera-switch effect: a short burst of static with the camera label every
// time the page (pathname) changes, and once on the first load.
//
// A note from me : almost the whole of FNaF is played through the camera
// monitor. You switch from camera to camera to keep an eye on the animatronics.
// Each section of this site is a camera, so I wanted changing pages to feel
// like switching cameras: a short moment of static, then the new feed.
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getCameraForPath } from '../../utils/cameras.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'

const TRANSITION_MS = 350

function CameraTransition() {
  // Only the pathname: changing ?q= or filters is not a camera switch.
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)
  const { visitCamera } = useAchievements()

  // "All cameras checked" star: every page change counts as checking that camera.
  useEffect(() => visitCamera(getCameraForPath(pathname).id), [pathname, visitCamera])

  useEffect(() => {
    // Runs on the first load and on every pathname change.
    if (prefersReducedMotion()) return undefined

    setVisible(true)
    const timeoutId = setTimeout(() => setVisible(false), TRANSITION_MS)
    // Cleanup: a quick second navigation cancels the old timer (a new one
    // starts right after), and unmounting never leaves a timer running.
    return () => clearTimeout(timeoutId)
  }, [pathname])

  if (!visible) return null

  const camera = getCameraForPath(pathname)

  // Fixed on top, but pointer-events-none and drawn OVER the page: the new page
  // is already rendered underneath, so navigation is never delayed.
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-60 overflow-hidden bg-stage-950/60">
      {/* Static: bigger than the screen so the jittering never shows an edge */}
      <div className="tv-static absolute inset-[-10%] animate-noise opacity-90" />
      <div className="scanlines absolute inset-0" />

      <div className="absolute top-4 left-4 font-display leading-tight text-stone-100 sm:top-6 sm:left-6">
        <p className="flex items-center gap-2 text-2xl sm:text-3xl">
          <span className="inline-block size-3 animate-blink rounded-full bg-alarm" />
          CAM {camera.id} · {camera.label.toUpperCase()}
        </p>
        <p className="text-lg text-monitor sm:text-xl">{camera.feedName}</p>
      </div>
    </div>
  )
}

export default CameraTransition
