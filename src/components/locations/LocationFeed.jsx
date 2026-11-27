// A location shown as a live security camera: wide monitor frame, camera id and
// name in the top-left, REC dot, a ticking night clock, scanlines, vignette,
// light noise, and a short burst of static when the feed opens.
//
// A note from me: in every main FNaF game you watch the building through these
// camera feeds, night after night. That's why each location on this site is
// not just a picture but a "live camera": a camera number, a recording dot and
// a clock running from 12 AM, like the monitor you hold in the game.
import { useEffect, useState } from 'react'
import ApiImage from '../common/ApiImage.jsx'
import { prefersReducedMotion } from '../../utils/motion.js'

const STATIC_BURST_MS = 450

/** 0 -> "12:00:00 AM", 3757 -> "1:02:37 AM" (in-game night clock). */
function formatNightTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600) % 12
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value) => String(value).padStart(2, '0')
  return `${hours === 0 ? 12 : hours}:${pad(minutes)}:${pad(seconds)} AM`
}

/**
 * The parent renders this with key={location.id}, so a new location mounts a
 * fresh feed: the clock restarts and the static burst plays again.
 *
 * @param {{
 *   location: { name: string, img: string, game: string },
 *   cameraId: string,   // e.g. "2B"
 * }} props
 */
function LocationFeed({ location, cameraId }) {
  const [seconds, setSeconds] = useState(0)
  // No burst at all with reduced motion.
  const [burst, setBurst] = useState(() => !prefersReducedMotion())

  // One interval for the clock, cleared on unmount.
  useEffect(() => {
    const startedAt = Date.now()
    const intervalId = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000)
    return () => clearInterval(intervalId)
  }, [])

  // Static burst when the feed opens (like switching cameras).
  useEffect(() => {
    if (!burst) return undefined
    const timeoutId = setTimeout(() => setBurst(false), STATIC_BURST_MS)
    return () => clearTimeout(timeoutId)
  }, [burst])

  const textShadow = '[text-shadow:0_1px_3px_rgb(0_0_0)]'

  return (
    <figure className="relative aspect-video w-full overflow-hidden border-2 border-stage-600 bg-stage-950">
      <ApiImage
        path={location.img}
        alt={`${location.name} (${location.game})`}
        aspect="none"
        fit="cover"
        priority
        className="size-full"
        imgClassName="saturate-[0.8]"
      />

      {/* Camera look: light constant noise, vignette, scanlines */}
      <div aria-hidden="true" className="tv-static pointer-events-none absolute inset-[-10%] opacity-10 motion-safe:animate-noise" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(0_0_0/0.65)_100%)]"
      />
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />

      {/* Overlay texts. max-w + truncate keep them apart on small screens. */}
      <figcaption
        className={`absolute top-2 left-2 max-w-[70%] font-display leading-none text-stone-100 sm:top-3 sm:left-3 ${textShadow}`}
      >
        <span className="block text-2xl sm:text-3xl">CAM {cameraId}</span>
        <span className="block truncate text-lg text-monitor sm:text-xl">{location.name}</span>
      </figcaption>
      <p
        className={`absolute top-2 right-2 flex items-center gap-1.5 font-display text-lg leading-none text-stone-100 sm:top-3 sm:right-3 sm:text-xl ${textShadow}`}
      >
        <span aria-hidden="true" className="inline-block size-2.5 animate-blink rounded-full bg-alarm" />
        REC
      </p>
      {/* Decorative clock: hidden from screen readers so it is not read every second */}
      <p
        aria-hidden="true"
        className={`absolute right-2 bottom-2 font-display text-base leading-none text-stone-200 tabular-nums sm:right-3 sm:bottom-3 sm:text-xl ${textShadow}`}
      >
        NIGHT 1 · {formatNightTime(seconds)}
      </p>

      {burst && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-stage-950/70">
          <div className="tv-static absolute inset-[-10%] animate-noise" />
        </div>
      )}
    </figure>
  )
}

export default LocationFeed
