// Full-screen Golden Freddy sequence shown after clicking the corner image.
// Purely visual: the phase (and its timing) is controlled by GoldenFreddyEasterEgg.
//
// Phases, normal motion:   face -> static -> text -> fading
// Phases, reduced motion:  face -> text -> fading (plain fades, no shake/flicker/scale)
import GlitchText from '../common/GlitchText.jsx'

/**
 * @param {{
 *   phase: 'face' | 'static' | 'text' | 'fading',
 *   src: string,             // the same image URL the corner image already loaded
 *   reducedMotion: boolean,
 * }} props
 */
function GoldenFreddyJumpscare({ phase, src, reducedMotion }) {
  const showStatic = !reducedMotion && (phase === 'static' || phase === 'text' || phase === 'fading')
  const showText = phase === 'text' || phase === 'fading'
  // With reduced motion the face and the text are two separate, calm steps.
  const showFace = reducedMotion ? phase === 'face' : true

  return (
    // z-90: above the navbar (50), camera transition (60) and glitch overlay (70).
    // No pointer-events-none: it blocks clicks while visible.
    <div
      role="presentation"
      className={`fixed inset-0 z-90 grid place-items-center overflow-hidden bg-black/95 ${
        phase === 'fading' ? 'animate-fade-out' : ''
      }`}
    >
      {showFace && (
        <img
          src={src}
          alt="Golden Freddy"
          className={`col-start-1 row-start-1 h-[60vh] w-auto max-w-[90vw] object-contain ${
            reducedMotion ? 'animate-fade-only' : 'animate-jumpscare'
          }`}
        />
      )}

      {showStatic && (
        <>
          {/* Heavy static: two noise layers and a flickering dark veil */}
          <div className="tv-static absolute inset-[-10%] animate-noise" />
          <div className="tv-static absolute inset-[-10%] animate-noise opacity-80 [animation-direction:reverse] [background-size:5px_7px,9px_5px,100%_100%]" />
          <div className="absolute inset-0 animate-fast-flicker bg-stage-950/40" />
          <div className="scanlines absolute inset-0" />
        </>
      )}

      {showText && (
        <div className={`relative col-start-1 row-start-1 ${reducedMotion ? 'animate-fade-only' : 'animate-fast-flicker'}`}>
          <GlitchText
            text="IT'S ME"
            animated={!reducedMotion}
            className="text-6xl leading-none sm:text-8xl lg:text-9xl"
          />
        </div>
      )}
    </div>
  )
}

export default GoldenFreddyJumpscare
