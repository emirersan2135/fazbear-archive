// Global sound setting (on by default), saved in the browser. The navbar
// speaker toggles it; the phone ring and the music box only play while it is on.
import { createContext, useCallback, useContext, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

const SoundContext = createContext(null)

const validateSetting = (value) => (typeof value === 'boolean' ? value : undefined)

/** Provides { soundOn, toggleSound } to the whole app (see main.jsx). */
export function SoundProvider({ children }) {
  const [soundOn, setSoundOn] = useLocalStorage('fazbear-sound:v1', true, validateSetting)
  const toggleSound = useCallback(() => setSoundOn((on) => !on), [setSoundOn])
  const value = useMemo(() => ({ soundOn, toggleSound }), [soundOn, toggleSound])
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

/** @returns {{ soundOn: boolean, toggleSound: () => void }} */
// eslint-disable-next-line react-refresh/only-export-components
export function useSound() {
  const context = useContext(SoundContext)
  if (!context) throw new Error('useSound must be used inside <SoundProvider>')
  return context
}
