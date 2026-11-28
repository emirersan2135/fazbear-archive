// usePageVisible: false while the browser tab is hidden (another tab, minimized
// window). The arcade games pause their game loops while it is false.
import { useEffect, useState } from 'react'

const isVisible = () => typeof document === 'undefined' || document.visibilityState !== 'hidden'

/** @returns {boolean} true while the tab is visible */
export function usePageVisible() {
  const [visible, setVisible] = useState(isVisible)

  useEffect(() => {
    const update = () => setVisible(isVisible())
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  return visible
}
