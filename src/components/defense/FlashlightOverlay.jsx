// Flashlight effect over the camera feed: darkness, then a warm-white cone of
// light from the bottom center that flickers on for a moment.
// (Lore note in src/utils/defenses.js.)
import FlashlightBeam from './FlashlightBeam.jsx'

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
          <FlashlightBeam withCone />
        </div>
      ) : (
        <div className="absolute inset-0 bg-black/95" />
      )}
    </div>
  )
}

export default FlashlightOverlay
