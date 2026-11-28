// Warm-white flashlight beam with dark edges around it. Shared by the
// flashlight defense on Foxy's page (FlashlightOverlay) and the office, where
// hovering an animatronic shines the light on it.
// The beam center comes from the CSS variables --beam-x / --beam-y, so a
// parent can move it (e.g. follow the pointer) without re-rendering React.

/**
 * @param {{
 *   withCone?: boolean,   // also draw the cone of light coming from the bottom center
 *   vignette?: boolean,   // darken everything outside the beam (off in the office: only the beam adds light)
 *   className?: string,   // e.g. visibility/transition classes
 * }} props
 */
function FlashlightBeam({ withCone = false, vignette = true, className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {/* Dark vignette around the beam */}
      {vignette && <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_75%_at_var(--beam-x,50%)_var(--beam-y,70%),transparent_35%,rgb(0_0_0/0.92)_75%)]" />}
      {/* Warm-white spot */}
      <div className="absolute inset-0 mix-blend-screen bg-[radial-gradient(ellipse_38%_55%_at_var(--beam-x,50%)_var(--beam-y,72%),rgb(255_243_214/0.55),rgb(255_226_170/0.18)_55%,transparent_75%)]" />
      {withCone && (
        <div className="absolute inset-x-[30%] bottom-0 h-1/2 mix-blend-screen bg-[linear-gradient(to_top,rgb(255_240_205/0.25),transparent)] [clip-path:polygon(35%_100%,65%_100%,100%_0,0_0)]" />
      )}
    </div>
  )
}

export default FlashlightBeam
