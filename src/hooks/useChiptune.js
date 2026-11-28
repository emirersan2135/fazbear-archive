// useChiptune: plays one jukebox tune at a time (startTune in sound.js).
// The music stops when stop() is called, when the global sound setting is
// switched off, and when the component using it unmounts (modal closed, page
// left). Returns the id of the tune that is playing (or null).
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSound } from '../context/SoundContext.jsx'
import { startTune } from '../utils/sound.js'

/** @returns {{ playing: string | null, play: (tuneId: string) => void, stop: () => void, soundOn: boolean }} */
export function useChiptune() {
  const { soundOn } = useSound()
  const [playing, setPlaying] = useState(null)
  const playerRef = useRef(null)

  const stop = useCallback(() => {
    playerRef.current?.stop()
    playerRef.current = null
    setPlaying(null)
  }, [])

  const play = useCallback(
    (id) => {
      playerRef.current?.stop()
      playerRef.current = soundOn ? startTune(id) : null
      setPlaying(soundOn ? id : null)
    },
    [soundOn],
  )

  // Sound switched off in the navbar: stop at once.
  useEffect(() => {
    if (!soundOn) stop()
  }, [soundOn, stop])

  // Always silent after unmount.
  useEffect(() => () => playerRef.current?.stop(), [])

  return { playing, play, stop, soundOn }
}
