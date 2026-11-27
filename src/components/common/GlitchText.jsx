// Shared "broken signal" text: a white word with a red and a cyan copy shifted
// behind it (RGB split), jittering with the glitch keyframe.
// Used by GlitchOverlay (Bite of '87) and the Golden Freddy jumpscare.

/**
 * @param {{
 *   text: string,
 *   className?: string, // size/spacing, e.g. "text-5xl sm:text-7xl"
 *   animated?: boolean, // false = no jitter (reduced motion)
 * }} props
 */
function GlitchText({ text, className = '', animated = true }) {
  return (
    // aria-hidden: the parent announces the text once through its own aria-live region.
    <p
      aria-hidden="true"
      className={`relative px-4 text-center font-display text-stone-100 ${animated ? 'animate-glitch' : ''} ${className}`}
    >
      <span className="absolute inset-0 -translate-x-1 text-alarm opacity-70 mix-blend-screen">{text}</span>
      <span className="absolute inset-0 translate-x-1 text-cyan-400 opacity-70 mix-blend-screen">{text}</span>
      <span className="relative">{text}</span>
    </p>
  )
}

export default GlitchText
