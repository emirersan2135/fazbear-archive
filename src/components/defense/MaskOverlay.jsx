// The Freddy mask view over the camera feed: black everywhere except two big
// eye holes with a fuzzy brown fur rim. Drawn by hand as inline SVG.
//
// A note from me: in FNaF 2, putting on the mask turns the whole screen black
// except two big eye holes. Their edges are worn brown fur, and the top of the
// mask's muzzle cuts into the bottom of each hole. I recreated that look myself
// with SVG instead of using a screenshot, so the site has no copied game art
// and the mask scales sharply on every screen.

// Eye-hole outlines in a 400x300 box (left eye; the right one is mirrored).
// Rounded, slightly D-shaped and tilted outward. The bottom is hidden behind
// the cheeks drawn later, which gives each hole its curved lower edge.
const LEFT_EYE = 'M78 150 C66 104 98 66 146 64 C184 63 198 94 194 132 C192 152 186 168 178 178 L92 186 C84 176 80 164 78 150 Z'
const RIGHT_EYE = 'M322 150 C334 104 302 66 254 64 C216 63 202 94 206 132 C208 152 214 168 222 178 L308 186 C316 176 320 164 322 150 Z'

// Top of the muzzle/cheeks: two shallow upward curves meeting at the nose.
const CHEEKS = 'M0 300 L0 176 C40 168 70 150 136 146 C176 146 192 162 200 172 C208 162 224 146 264 146 C330 150 360 168 400 176 L400 300 Z'

/**
 * @param {{
 *   phase: 'raise' | 'hold' | 'lower' | 'return' | null, // null = idle (hidden)
 *   reducedMotion: boolean,
 * }} props
 */
function MaskOverlay({ phase, reducedMotion }) {
  const on = phase === 'raise' || phase === 'hold'

  // The overlay is always mounted (hidden below the feed when idle), so the
  // CSS transition can animate both ways.
  // Normal: slide up from the bottom (300 ms) and back down.
  // Reduced motion: no sliding, just fade in and out.
  const fadeClasses = on ? 'motion-fade opacity-100' : 'motion-fade opacity-0'
  const slideClasses = on
    ? 'transition-transform duration-300 ease-out translate-y-0'
    : 'transition-transform duration-300 ease-out translate-y-full'
  const motionClasses = reducedMotion ? fadeClasses : slideClasses

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${motionClasses}`}>
      {/* Slow sway while the mask is held up (never with reduced motion) */}
      <div className={`absolute inset-[-6%] ${!reducedMotion && phase === 'hold' ? 'animate-sway' : ''}`}>
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="size-full">
          <defs>
            {/* SVG mask: white = keep the black layer, black = cut a hole */}
            <mask id="mask-eye-holes">
              <rect width="400" height="300" fill="white" />
              <path d={LEFT_EYE} fill="black" />
              <path d={RIGHT_EYE} fill="black" />
            </mask>

            {/* Noise that slightly bends the rim lines, so they look like fur */}
            <filter id="mask-fur" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="7" />
              <feGaussianBlur stdDeviation="0.8" />
            </filter>

            <radialGradient id="mask-fur-shade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#6b4428" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#3b2416" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="mask-cheek" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5a3820" />
              <stop offset="35%" stopColor="#2a190e" />
              <stop offset="100%" stopColor="#000000" />
            </linearGradient>
          </defs>

          {/* Pitch black with the eye holes cut out, plus faint fur shading around them */}
          <g mask="url(#mask-eye-holes)">
            <rect width="400" height="300" fill="#000" />
            <ellipse cx="138" cy="122" rx="96" ry="84" fill="url(#mask-fur-shade)" />
            <ellipse cx="262" cy="122" rx="96" ry="84" fill="url(#mask-fur-shade)" />
          </g>

          {/* Fuzzy fur rim: a wide dark stroke under a thinner lighter one */}
          <g fill="none" strokeLinejoin="round" filter="url(#mask-fur)">
            <path d={LEFT_EYE} stroke="#3b2416" strokeWidth="16" />
            <path d={RIGHT_EYE} stroke="#3b2416" strokeWidth="16" />
            <path d={LEFT_EYE} stroke="#6b4428" strokeWidth="6" />
            <path d={RIGHT_EYE} stroke="#6b4428" strokeWidth="6" />
          </g>

          {/* Curved brown cheeks cut the bottom of both holes */}
          <path d={CHEEKS} fill="url(#mask-cheek)" />
          <path d={CHEEKS} fill="none" stroke="#6b4428" strokeWidth="5" filter="url(#mask-fur)" />
        </svg>
      </div>
    </div>
  )
}

export default MaskOverlay
