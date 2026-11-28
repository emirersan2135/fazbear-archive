// A wide 16:9 "picture" scene (the office on the home page, the arcade room):
// it scales with its width (container query units, cqw), and on narrow screens
// it keeps a minimum width and scrolls sideways INSIDE its own box, starting
// in the middle, with "◀ Look left / Look right ▶" buttons. The page itself
// never scrolls horizontally.
import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../../utils/motion.js'
import { BUTTON_PIXEL_SECONDARY } from './buttonStyles.js'

/**
 * @param {{
 *   sceneClassName?: string,       // background of the scene
 *   below?: import('react').ReactNode, // e.g. a caption between the scene and the look buttons
 *   children: import('react').ReactNode,
 * }} props
 */
function WideScene({ sceneClassName = '', below, children }) {
  const scrollRef = useRef(null)

  // On narrow screens start looking at the middle.
  useEffect(() => {
    const box = scrollRef.current
    if (box) box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2
  }, [])

  function look(direction) {
    const box = scrollRef.current
    box?.scrollBy({ left: direction * box.clientWidth * 0.45, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div>
      <div ref={scrollRef} className="overflow-x-auto overscroll-x-contain rounded border-2 border-stage-700">
        <div className={`@container relative mx-auto aspect-video w-full min-w-240 overflow-hidden lg:min-w-0 ${sceneClassName}`}>
          {children}
        </div>
      </div>

      {below}

      <div className="mt-2 flex justify-between gap-2 lg:hidden">
        <button type="button" onClick={() => look(-1)} className={BUTTON_PIXEL_SECONDARY}>
          ◀ Look left
        </button>
        <button type="button" onClick={() => look(1)} className={BUTTON_PIXEL_SECONDARY}>
          Look right ▶
        </button>
      </div>
    </div>
  )
}

export default WideScene
