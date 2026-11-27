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
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { prefersReducedMotion } from '../../utils/motion.js'
import { BUTTON_PIXEL } from './buttonStyles.js'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const SIZE_CLASSES = { md: 'max-w-2xl', lg: 'max-w-4xl' }

/**
 * The open dialog. Mounting = opening, unmounting = closing, so every effect
 * below runs exactly once per opening and cleans up on close.
 */
function ModalPanel({ title, onClose, children, contentKey, size }) {
  const titleId = useId()
  const panelRef = useRef(null)
  // The element that had focus when the dialog opened (usually the clicked object).
  const [opener] = useState(() => document.activeElement)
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

  // Lock page scrolling; pad the body so the page doesn't jump when the scrollbar disappears.
  useEffect(() => {
    const { overflow, paddingRight } = document.body.style
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [])

  // Give focus back to the opener when the dialog closes.
  useEffect(() => {
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [opener])

  // Move focus into the dialog: on open, and again when its content changes
  // (e.g. the help-wanted ad turns into the contract).
  useEffect(() => {
    const panel = panelRef.current
    const first = panel.querySelector(FOCUSABLE)
    ;(first ?? panel).focus({ preventScroll: true })
  }, [contentKey])

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    // Focus trap: from the last element go to the first, and the other way round.
    const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)]
    if (nodes.length === 0) {
      event.preventDefault()
      return
    }
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  let motionClasses
  if (reducedMotion) motionClasses = `motion-fade ${entered ? 'opacity-100' : 'opacity-0'}`
  else motionClasses = `transition-[transform,opacity] duration-300 ease-out ${entered ? 'scale-100 opacity-100' : 'scale-[0.15] opacity-0'}`

  return (
    // Backdrop: a click directly on it (not on the panel) closes the dialog.
    <div
      className="fixed inset-0 z-80 overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-6"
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
