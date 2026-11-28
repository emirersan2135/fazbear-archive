// The full-screen frame around every arcade game: black CRT look (scanlines,
// curved-screen vignette), the game title and an "✕ EXIT" button.
//
// Fullscreen: on open it asks the browser for real fullscreen
// (element.requestFullscreen). The layer itself is already a fixed overlay
// over the whole viewport, so if fullscreen is unavailable or refused (iOS
// Safari, a direct ?game= link without a click) it simply stays like that and
// looks the same.
// Exit: the EXIT button, Escape, or leaving browser fullscreen (Escape in
// fullscreen is handled by the browser, we notice it via "fullscreenchange").
// Focus moves in, stays inside (focus trap) and returns to the cabinet; page
// scrolling is locked (useDialogBehavior, shared with Modal).
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useDialogBehavior } from '../../hooks/useDialogBehavior.js'
import { BUTTON_PIXEL } from '../common/buttonStyles.js'

/**
 * @param {{ title: string, onExit: () => void, children: import('react').ReactNode }} props
 */
function GameScreen({ title, onExit, children }) {
  const titleId = useId()
  const screenRef = useRef(null)
  const { handleKeyDown } = useDialogBehavior(screenRef, { onClose: onExit })

  // The latest onExit, for the fullscreenchange listener below.
  const onExitRef = useRef(onExit)
  useEffect(() => {
    onExitRef.current = onExit
  })

  useEffect(() => {
    const screen = screenRef.current
    let inFullscreen = false

    function handleFullscreenChange() {
      if (document.fullscreenElement === screen) inFullscreen = true
      // The browser left fullscreen (e.g. Escape): leave the game too.
      else if (inFullscreen) {
        inFullscreen = false
        onExitRef.current()
      }
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)

    if (document.fullscreenEnabled && screen.requestFullscreen) {
      // Refused (no recent click, iOS...) -> keep the overlay, no error.
      screen.requestFullscreen().catch(() => {})
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      if (document.fullscreenElement === screen) document.exitFullscreen().catch(() => {})
    }
  }, [])

  return createPortal(
    <div
      ref={screenRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-85 flex touch-manipulation flex-col overflow-hidden bg-black pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-stone-100 focus:outline-none"
    >
      <div className="relative z-10 flex items-center justify-between gap-3 border-b-2 border-stage-700 px-3 py-2 sm:px-5">
        <h2 id={titleId} className="font-pixel text-[10px] leading-tight text-monitor sm:text-sm">
          {title}
        </h2>
        <button type="button" onClick={onExit} className={BUTTON_PIXEL}>
          ✕ Exit
        </button>
      </div>

      {/* The game itself; it scrolls only if the screen is very small */}
      <div className="relative z-0 flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>

      {/* CRT look on top: scanlines and a dark curved-screen vignette (no pointer events) */}
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0 z-20" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[2.5rem] shadow-[inset_0_0_120px_40px_rgb(0_0_0/0.85)]"
      />
    </div>,
    document.body,
  )
}

export default GameScreen
