// The night guard who signed the contract on the home page. Shared through
// Context so the navbar ("Guard: Mike") updates the moment the contract is
// signed. Saved only in this browser with useLocalStorage; never sent anywhere.
import { createContext, useCallback, useContext, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { cleanGuardName, validateGuardName } from '../utils/guardName.js'

const STORAGE_KEY = 'fazbear-guard:v1'

const GuardContext = createContext(null)

// validate() for useLocalStorage: keep only a well-formed { name, signedAt }.
function validateStoredGuard(stored) {
  if (stored === null) return null
  if (typeof stored !== 'object' || validateGuardName(stored.name) !== null) return undefined
  return { name: cleanGuardName(stored.name), signedAt: String(stored.signedAt ?? '') }
}

/** @param {{ children: import('react').ReactNode }} props */
export function GuardProvider({ children }) {
  const [guard, setGuard] = useLocalStorage(STORAGE_KEY, null, validateStoredGuard)

  const signContract = useCallback(
    (name) => setGuard({ name: cleanGuardName(name), signedAt: new Date().toISOString() }),
    [setGuard],
  )
  const clearGuard = useCallback(() => setGuard(null), [setGuard])

  const value = useMemo(() => ({ guard, signContract, clearGuard }), [guard, signContract, clearGuard])
  return <GuardContext.Provider value={value}>{children}</GuardContext.Provider>
}

/**
 * @returns {{ guard: { name: string, signedAt: string } | null, signContract: (name: string) => void, clearGuard: () => void }}
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useGuard() {
  const context = useContext(GuardContext)
  if (context === null) throw new Error('useGuard() must be used inside <GuardProvider> (see main.jsx).')
  return context
}
