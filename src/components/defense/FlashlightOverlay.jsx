// Flashlight effect over the camera feed: darkness, then a warm-white cone of
// light from the bottom center that flickers on for a moment.
// (Lore note in src/utils/defenses.js.)

/**
 * @param {{
 *   active: boolean,     // the hallway is dark (whole sequence)
 *   lit: boolean,        // the light is on right now
 *   flashKey: number,    // changes on every flash, restarts the flicker animation
 *   reducedMotion: boolean,
 * }} props
 */
function FlashlightOverlay({ active, lit, flashKey, reducedMotion }) {
  if (!active) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {lit ? (
        // key: a new element per flash, so the short flicker plays every time.
        <div key={flashKey} className={`absolute inset-0 ${reducedMotion ? '' : 'animate-flash'}`}>
          {/* Dark vignette around the beam */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_75%_at_50%_70%,transparent_35%,rgb(0_0_0/0.92)_75%)]" />
          {/* Warm-white cone coming from the bottom center */}
          <div className="absolute inset-0 mix-blend-screen bg-[radial-gradient(ellipse_38%_55%_at_50%_72%,rgb(255_243_214/0.55),rgb(255_226_170/0.18)_55%,transparent_75%)]" />
          <div className="absolute inset-x-[30%] bottom-0 h-1/2 mix-blend-screen bg-[linear-gradient(to_top,rgb(255_240_205/0.25),transparent)] [clip-path:polygon(35%_100%,65%_100%,100%_0,0_0)]" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-black/95" />
      )}
    </div>
  )
}

export default FlashlightOverlay
