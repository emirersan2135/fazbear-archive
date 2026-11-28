// FNaF-style security camera map: a floor plan drawn with thin lines, a
// CameraButton for every camera, the "YOU" office and the room name in big
// pixel letters at the top left.
//
// A note from me: in the first FNaF game you watch the animatronics through
// exactly this kind of screen. A small map of the pizzeria with camera buttons
// on it, and you tap them to switch feeds. Since the site's sections are
// already "cameras", I turned the menu into that map.
//
// Generic on purpose: the navbar passes the site sections (cameras.js), and
// the location detail page (prompt 7) will pass the locations of one game
// instead. It only needs { id, label, feedName, to, mapPosition } per camera.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import CameraButton from './CameraButton.jsx'

const OFFICE_BOX_CLASS =
  'absolute -translate-x-1/2 -translate-y-1/2 border-2 border-stone-100 bg-stage-800 px-1.5 py-0.5 font-display text-lg leading-none text-stone-100'

const SIZE_CLASSES = {
  // Taller box on phones so the buttons have room, wider on bigger screens.
  full: 'aspect-[4/5] sm:aspect-[16/10]',
  compact: 'aspect-[4/3]',
}

// Sort "01", "02", "1A", "10"... like people read them, for a logical Tab order.
const byCameraId = (a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })

/**
 * @param {{
 *   cameras: Array<{ id: string, label: string, feedName: string, to: string,
 *                    mapPosition: { x: number, y: number }, badge?: number }>,
 *   activeId?: string,
 *   rooms?: Array<{ x: number, y: number, w: number, h: number, label?: string }>, // label: printed inside the room
 *   lines?: Array<{ x1: number, y1: number, x2: number, y2: number }>,
 *   office?: { x: number, y: number, label?: string, to?: string } | null, // with `to`: a link
 *   title?: string,          // shown when no camera is active or hovered
 *   onNavigate?: () => void, // e.g. close the menu after a click
 *   size?: 'compact' | 'full',
 * }} props
 */
function CameraMap({
  cameras,
  activeId,
  rooms = [],
  lines = [],
  office = null,
  title = 'CAMERA SYSTEM',
  onNavigate,
  size = 'full',
}) {
  const [highlightedId, setHighlightedId] = useState(null)

  // DOM order = Tab order. Buttons are absolutely positioned, so their order
  // in the code does not change where they appear on the map.
  const sortedCameras = [...cameras].sort(byCameraId)

  // What the screen shows: the hovered/focused camera, else the active one.
  const shownCamera =
    sortedCameras.find((cam) => cam.id === highlightedId) ?? sortedCameras.find((cam) => cam.id === activeId)

  return (
    <div className="w-full border-2 border-stage-600 bg-stage-950 p-3 sm:p-4">
      {/* Room name in big pixel letters, like "Kitchen" in the game */}
      <div className="flex items-start justify-between gap-3">
        <p className="min-h-9 font-display text-3xl leading-none text-stone-100 sm:text-4xl">
          {shownCamera ? shownCamera.feedName : title}
        </p>
        <p aria-hidden="true" className="flex items-center gap-1.5 font-display text-xl leading-none text-stone-300">
          <span className="inline-block size-2.5 animate-blink rounded-full bg-alarm" />
          REC
        </p>
      </div>

      {/* The map box. Everything inside uses percentages of this box. */}
      <div className={`relative mt-2 w-full overflow-hidden ${SIZE_CLASSES[size] ?? SIZE_CLASSES.full}`}>
        <div aria-hidden="true" className="tv-static pointer-events-none absolute inset-0 opacity-15" />

        {/* Floor plan. viewBox 0-100 = percent. preserveAspectRatio="none" lets it
            stretch with the box; non-scaling-stroke keeps the lines thin anyway. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full text-stone-300/80"
        >
          {rooms.map((room) => (
            <rect
              key={`${room.x}-${room.y}-${room.w}-${room.h}`}
              x={room.x}
              y={room.y}
              width={room.w}
              height={room.h}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {lines.map((line) => (
            <line
              key={`${line.x1}-${line.y1}-${line.x2}-${line.y2}`}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="currentColor"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {/* Names of the rooms that have no camera button (HTML text, so it is not
            stretched like the SVG). */}
        {rooms
          .filter((room) => room.label)
          .map((room) => (
            <span
              key={room.label}
              aria-hidden="true"
              className="pointer-events-none absolute grid place-items-center text-center font-display text-xs leading-none tracking-wider text-stone-500 sm:text-base"
              style={{ left: `${room.x}%`, top: `${room.y}%`, width: `${room.w}%`, height: `${room.h}%` }}
            >
              {room.label}
            </span>
          ))}

        {/* The player's office. With office.to it is a link (the home page is the office). */}
        {office &&
          (office.to ? (
            <Link
              to={office.to}
              onClick={onNavigate}
              aria-label={`${office.label ?? 'YOU'}: the security office (home page)`}
              className={`${OFFICE_BOX_CLASS} touch-target hover:border-monitor hover:text-monitor focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none`}
              style={{ left: `${office.x}%`, top: `${office.y}%` }}
            >
              {office.label ?? 'YOU'}
            </Link>
          ) : (
            <div aria-hidden="true" className={OFFICE_BOX_CLASS} style={{ left: `${office.x}%`, top: `${office.y}%` }}>
              {office.label ?? 'YOU'}
            </div>
          ))}

        {/* Camera buttons, centered on their mapPosition.
            Inline style is used only for these data-driven positions. */}
        {sortedCameras.map((cam) => (
          <div
            key={cam.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${cam.mapPosition.x}%`, top: `${cam.mapPosition.y}%` }}
          >
            <CameraButton
              to={cam.to}
              id={cam.id}
              label={cam.label}
              badge={cam.badge}
              active={cam.id === activeId}
              size="map"
              onClick={onNavigate}
              onHighlight={() => setHighlightedId(cam.id)}
              onHighlightEnd={() => setHighlightedId(null)}
            />
          </div>
        ))}

        <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
      </div>

      {/* The real page name, so the map is never only "room names" */}
      <p className="mt-2 min-h-6 font-display text-xl leading-6 text-monitor">
        {shownCamera ? `CAM ${shownCamera.id} · ${shownCamera.label}` : 'Select a camera'}
      </p>
    </div>
  )
}

export default CameraMap
