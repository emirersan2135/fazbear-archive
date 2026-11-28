// Accessible modal dialog, rendered into document.body with a portal.
// Used by the office objects on the home page (newspapers, contract, phone,
// handbook).
//
// - role="dialog" + aria-modal, labelled by its visible title
// - focus moves into the dialog, Tab/Shift+Tab stay inside it (focus trap)
// - Escape, the close button and a click on the backdrop close it
// - focus returns to the element that opened it
// - the page behind it cannot scroll while it is open
// - it zooms up from the clicked object (motion-safe), otherwise a simple fade
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { prefersReducedMotion } from '../../utils/motion.js'
import { BUTTON_PIXEL } from './buttonStyles.js'
import { useDialogBehavior } from '../../hooks/useDialogBehavior.js'

const SIZE_CLASSES = { md: 'max-w-2xl', lg: 'max-w-4xl' }

/**
 * The open dialog. Mounting = opening, unmounting = closing, so every effect
 * below runs exactly once per opening and cleans up on close.
 */
function ModalPanel({ title, onClose, children, contentKey, size }) {
  const titleId = useId()
  const panelRef = useRef(null)
  // Focus in/out, focus trap, Escape and scroll lock (shared with GameScreen).
  const { opener, handleKeyDown } = useDialogBehavior(panelRef, { onClose, focusKey: contentKey })
  const [entered, setEntered] = useState(false)
  const reducedMotion = prefersReducedMotion()

  // Zoom from the opener: set the transform origin to the opener's center,
  // measured with offsetLeft/Top (they ignore the starting scale transform).
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (opener instanceof HTMLElement && opener !== document.body) {
      const from = opener.getBoundingClientRect()
      const originX = from.left + from.width / 2 - panel.offsetLeft
      const originY = from.top + from.height / 2 - panel.offsetTop
      panel.style.transformOrigin = `${originX}px ${originY}px`
    }
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(frame)
  }, [opener])

  let motionClasses
  if (reducedMotion) motionClasses = `motion-fade ${entered ? 'opacity-100' : 'opacity-0'}`
  else motionClasses = `transition-[transform,opacity] duration-300 ease-out ${entered ? 'scale-100 opacity-100' : 'scale-[0.15] opacity-0'}`

  return (
    // Backdrop: a click directly on it (not on the panel) closes the dialog.
    <div
      className="fixed inset-0 z-80 overflow-y-auto overscroll-contain bg-black/80 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:p-6 sm:pt-[max(1.5rem,env(safe-area-inset-top))] sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="flex min-h-full items-center justify-center" onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}>
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={`relative w-full ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} focus:outline-none ${motionClasses}`}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id={titleId} className="font-pixel text-xs leading-tight text-monitor sm:text-sm">
              {title}
            </h2>
            <button type="button" onClick={onClose} className={BUTTON_PIXEL}>
              ✕ Close
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   title: string,
 *   children: import('react').ReactNode,
 *   contentKey?: string,   // change it when the content is replaced, to move focus to the new content
 *   size?: 'md' | 'lg',
 * }} props
 */
function Modal({ open, onClose, title, children, contentKey = '', size = 'md' }) {
  if (!open) return null
  return createPortal(
    <ModalPanel title={title} onClose={onClose} contentKey={contentKey} size={size}>
      {children}
    </ModalPanel>,
    document.body,
  )
}

export default Modal
