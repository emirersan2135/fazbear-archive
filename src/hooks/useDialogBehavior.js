// useDialogBehavior: everything a modal layer needs, shared by Modal (office
// dialogs) and GameScreen (full-screen arcade games):
// - remembers the element that opened it and gives focus back on close
// - moves focus into the panel (again whenever `focusKey` changes; [data-autofocus] first)
// - locks page scrolling while it is open
// - handleKeyDown: Escape closes, Tab/Shift+Tab stay inside (focus trap)
// The component calling it is mounted while open and unmounted on close.
import { useCallback, useEffect, useState } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * @param {import('react').RefObject<HTMLElement>} panelRef
 * @param {{ onClose: () => void, focusKey?: string }} options
 * @returns {{ opener: Element | null, handleKeyDown: (event: KeyboardEvent) => void }}
 */
export function useDialogBehavior(panelRef, { onClose, focusKey = '' }) {
  // The element that had focus when the layer opened (e.g. the clicked object).
  const [opener] = useState(() => document.activeElement)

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

  // Give focus back to the opener on close.
  useEffect(() => {
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [opener])

  // Move focus into the panel: on open, and again when its content changes.
  // An element marked data-autofocus wins (e.g. a game's Start button), otherwise the first focusable one.
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const first = panel.querySelector('[data-autofocus]') ?? panel.querySelector(FOCUSABLE)
    ;(first ?? panel).focus({ preventScroll: true })
  }, [panelRef, focusKey])

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return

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
    },
    [onClose, panelRef],
  )

  return { opener, handleKeyDown }
}
