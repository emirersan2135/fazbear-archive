// useSoundEffects: returns play(name) for the 8-bit sound effects, which does
// nothing while the global sound setting (navbar speaker) is off.
import { useCallback } from 'react'
import { useSound } from '../context/SoundContext.jsx'
import { playEffect } from '../utils/sound.js'

/** @returns {(name: string) => void} */
export function useSoundEffects() {
  const { soundOn } = useSound()
  return useCallback(
    (name) => {
      if (soundOn) playEffect(name)
    },
    [soundOn],
  )
}
