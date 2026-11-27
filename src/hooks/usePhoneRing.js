// usePhoneRing: rings the desk phone while `ringing` is true and the global
// sound setting is on. The ring stops the moment `ringing` turns false (Answer,
// Decline), the sound is switched off, or the component unmounts (modal closed,
// page left); the AudioContext is closed every time.
//
// Browsers block sound until the visitor interacts with the page, so the ring
// may start "suspended". `needsTap` is then true and `enableSound` (called from
// a click) resumes it.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSound } from '../context/SoundContext.jsx'
import { startPhoneRing } from '../utils/sound.js'

/**
 * @param {boolean} ringing
 * @returns {{ needsTap: boolean, enableSound: () => void }}
 */
export function usePhoneRing(ringing) {
  const { soundOn } = useSound()
  const active = ringing && soundOn
  const ringRef = useRef(null)
  const [suspended, setSuspended] = useState(false)

  useEffect(() => {
    if (!active) return undefined
    const ring = startPhoneRing(setSuspended)
    ringRef.current = ring
    // The first state is reported once from here (later changes via the callback).
    const timeoutId = setTimeout(() => setSuspended(ring.suspended), 0)
    return () => {
      clearTimeout(timeoutId)
      ring.stop()
      ringRef.current = null
    }
  }, [active])

  const enableSound = useCallback(() => ringRef.current?.resume(), [])

  return { needsTap: active && suspended, enableSound }
}
