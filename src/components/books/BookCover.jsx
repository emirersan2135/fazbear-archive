// Large book cover for the book detail page: spine shadow on the left edge,
// soft drop shadow and a slight 3D tilt that follows the mouse.
// The tilt is mouse-only (not touch) and is skipped with reduced motion.
import { useState } from 'react'
import ApiImage from '../common/ApiImage.jsx'
import { prefersReducedMotion } from '../../utils/motion.js'

const MAX_TILT_DEG = 8

/**
 * @param {{ book: { title: string, img: string } }} props
 */
function BookCover({ book }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  function handlePointerMove(event) {
    if (event.pointerType !== 'mouse' || prefersReducedMotion()) return
    const box = event.currentTarget.getBoundingClientRect()
    // -0.5 .. 0.5 from the center of the cover.
    const relativeX = (event.clientX - box.left) / box.width - 0.5
    const relativeY = (event.clientY - box.top) / box.height - 0.5
    setTilt({ x: -relativeY * MAX_TILT_DEG * 2, y: relativeX * MAX_TILT_DEG * 2 })
  }

  return (
    <div className="mx-auto w-full max-w-sm [perspective:900px]">
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        // Inline style only for the values computed from the mouse position.
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        className="relative overflow-hidden rounded-r-md shadow-[10px_16px_30px_rgb(0_0_0/0.7)] transition-transform duration-200 ease-out"
      >
        <ApiImage path={book.img} alt={`Cover of ${book.title}`} aspect="cover" fit="cover" priority className="bg-stage-800" />
        {/* Spine: a dark fold with a thin highlight along the left edge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-[linear-gradient(to_right,rgb(0_0_0/0.55),rgb(255_255_255/0.12)_45%,rgb(0_0_0/0.25)_60%,transparent)]"
        />
      </div>
    </div>
  )
}

export default BookCover
