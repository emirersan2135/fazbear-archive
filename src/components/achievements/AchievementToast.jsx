// The "STAR UNLOCKED" / "PRIZE WON" toast in the bottom-right corner. It shows
// the first toast of the queue for ~3 s, then removes it, so several unlocks
// at once appear one after another instead of piling up.
import { useEffect } from 'react'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import PixelStar, { PixelGift } from './PixelStar.jsx'

const SHOW_MS = 3000

function AchievementToast() {
  const { toasts, dismissToast } = useAchievements()
  const toast = toasts[0]

  // One timer per toast (its key); the cleanup clears it on change or unmount.
  useEffect(() => {
    if (!toast) return undefined
    const timeoutId = setTimeout(dismissToast, SHOW_MS)
    return () => clearTimeout(timeoutId)
  }, [toast, dismissToast])

  return (
    // Always mounted, so screen readers announce every new toast.
    <div aria-live="polite" className="pointer-events-none fixed right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-90">
      {toast && (
        <div
          key={toast.key}
          className="pixel-frame flex items-center gap-3 bg-black px-4 py-3 motion-safe:animate-fade-in motion-reduce:animate-fade-only"
        >
          {toast.kind === 'star' ? <PixelStar unlocked className="size-7" /> : <PixelGift className="size-7" />}
          <div>
            <p className="font-pixel text-[10px] text-spotlight">{toast.kind === 'star' ? 'STAR UNLOCKED' : 'PRIZE WON'}</p>
            <p className="mt-1 font-display text-xl leading-none text-stone-100">{toast.title}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default AchievementToast
