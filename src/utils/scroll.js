// Scrolls to a section on the same page (e.g. "Uncover the Lore" -> #lore)
// and moves keyboard focus there, so screen reader and keyboard users land in
// the right place too. Smooth only when the user allows motion.
import { prefersReducedMotion } from './motion.js'

/**
 * Use as an onClick handler of an <a href="#id"> link.
 *
 * @param {import('react').MouseEvent} event
 * @param {string} id Target element id, without "#".
 */
export function scrollToSection(event, id) {
  const target = document.getElementById(id)
  if (!target) return // let the browser handle the plain #hash link
  event.preventDefault()
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  target.focus({ preventScroll: true }) // the target needs tabIndex={-1}
}
