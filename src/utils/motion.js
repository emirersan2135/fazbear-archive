// Small helper for the "reduce motion" accessibility setting of the OS/browser.
// Effects (camera transition, jumpscare...) check it before animating.

/** True when the user asked the system for less motion. */
export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}
