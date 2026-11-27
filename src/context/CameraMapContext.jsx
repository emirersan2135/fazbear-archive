// Open/closed state of the navbar's camera map panel, shared so that other
// parts of the page (the CRT monitor in the office) can open the SAME panel
// instead of building a second map.
import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const CameraMapContext = createContext(null)

/** @param {{ children: import('react').ReactNode }} props */
export function CameraMapProvider({ children }) {
  const [open, setOpen] = useState(false)
  const openMap = useCallback(() => setOpen(true), [])
  const closeMap = useCallback(() => setOpen(false), [])
  const toggleMap = useCallback(() => setOpen((value) => !value), [])

  // Memoized so consumers only re-render when "open" changes.
  const value = useMemo(() => ({ open, openMap, closeMap, toggleMap }), [open, openMap, closeMap, toggleMap])
  return <CameraMapContext.Provider value={value}>{children}</CameraMapContext.Provider>
}

/**
 * @returns {{ open: boolean, openMap: () => void, closeMap: () => void, toggleMap: () => void }}
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useCameraMap() {
  const context = useContext(CameraMapContext)
  if (context === null) throw new Error('useCameraMap() must be used inside <CameraMapProvider> (see Layout.jsx).')
  return context
}
