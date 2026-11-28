// The Party Run map: the tiles as a CSS grid (drawn with gradients), room
// labels, the party tables with a waiting child each, and round tokens for
// Freddy and the patrols (their pixelated API images). Positions are in tiles
// and converted to percent, so the map scales with its box (container units).
import { memo } from 'react'
import { MAP_HEIGHT, MAP_WIDTH } from '../../utils/partyRunMaps.js'
import { currentSpeed } from '../../utils/partyRun.js'
import { STEP_MS } from '../../hooks/usePartyRun.js'
import PixelatedImage from './PixelatedImage.jsx'

// Tile looks. The dining area and the kitchen alternate two shades (checkered).
const TILE_CLASSES = {
  '#': 'bg-[#2a2430] shadow-[inset_0_0_0_0.15cqw_#3a3242]',
  ',': 'bg-[#17151b]',
  ':': 'bg-[repeating-linear-gradient(90deg,#5a3a22_0,#5a3a22_40%,#4a2f1b_40%,#4a2f1b_50%)]',
  S: 'bg-[repeating-linear-gradient(90deg,#5a3a22_0,#5a3a22_40%,#4a2f1b_40%,#4a2f1b_50%)]',
  '~': 'bg-[repeating-linear-gradient(90deg,#4c1d63_0,#4c1d63_30%,#3a1450_30%,#3a1450_60%,#5a2575_60%)]',
  ';': 'bg-[#3a2232]',
  D: 'bg-[#4a4250] shadow-[inset_0_0_0_0.2cqw_#6b6075]',
  K: 'bg-[#8b8f96] shadow-[inset_0_-0.4cqw_0_#5f636a]',
  T: 'bg-[#3a2232]',
}
const CHECKERED = { '.': ['bg-[#d6d3d1]', 'bg-[#1c1917]'], _: ['bg-[#3b3f46]', 'bg-[#2c2f35]'] }

function tileClass(tile, x, y) {
  const checker = CHECKERED[tile]
  if (checker) return checker[(x + y) % 2]
  return TILE_CLASSES[tile] ?? TILE_CLASSES['#']
}

// Percent position and size of one tile.
const tileBox = (x, y) => ({
  left: `${(x / MAP_WIDTH) * 100}%`,
  top: `${(y / MAP_HEIGHT) * 100}%`,
  width: `${100 / MAP_WIDTH}%`,
  height: `${100 / MAP_HEIGHT}%`,
})

/** A small pixel cake (drawn with SVG rectangles). */
function PixelCake({ className = '' }) {
  return (
    <svg viewBox="0 0 8 8" className={`[image-rendering:pixelated] ${className}`} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3.5" y="0" width="1" height="2" fill="#fde68a" />
      <rect x="1" y="2" width="6" height="2" fill="#f9a8d4" />
      <rect x="1" y="4" width="6" height="3" fill="#fef3c7" />
      <rect x="1" y="5" width="6" height="1" fill="#ef4444" />
      <rect x="0" y="7" width="8" height="1" fill="#a8a29e" />
    </svg>
  )
}

/** A generic pixel child (simple shapes, not based on any game sprite). Color = patience. */
function PixelChild({ color }) {
  return (
    <svg viewBox="0 0 8 10" className="size-full [image-rendering:pixelated]" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="0" width="4" height="4" fill={color} />
      <rect x="3" y="1" width="1" height="1" fill="#111" />
      <rect x="5" y="1" width="1" height="1" fill="#111" />
      <rect x="1" y="4" width="6" height="4" fill={color} />
      <rect x="2" y="8" width="1" height="2" fill={color} />
      <rect x="5" y="8" width="1" height="2" fill={color} />
    </svg>
  )
}

/** Grey = happy/calm, yellow = getting impatient, red = upset soon. */
function patienceColor(share) {
  if (share > 0.6) return '#a8a29e'
  if (share > 0.3) return '#facc15'
  return '#ef4444'
}

// The static part (tiles and labels) only renders again when the level changes.
const MapTiles = memo(function MapTiles({ map, labels }) {
  return (
    <>
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${MAP_WIDTH}, 1fr)` }} aria-hidden="true">
        {map.rows.flatMap((row, y) =>
          [...row].map((tile, x) => (
            <div key={`${x}-${y}`} className={`relative ${tileClass(tile, x, y)}`}>
              {tile === 'K' && <PixelCake className="absolute inset-[15%]" />}
            </div>
          )),
        )}
      </div>
      {labels.map((label) => (
        <span
          key={`${label.text}-${label.x}`}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-1/2 font-pixel text-[0.85cqw] leading-none whitespace-nowrap text-white/45"
          style={{ left: `${(label.x / MAP_WIDTH) * 100}%`, top: `${(label.y / MAP_HEIGHT) * 100}%` }}
        >
          {label.text}
        </span>
      ))}
    </>
  )
})

/** A round token with a pixelated API image, moving smoothly from tile to tile. */
function Token({ character, x, y, moveMs, ringClass, className = '', children }) {
  return (
    <div
      className={`absolute z-10 motion-safe:transition-[left,top] motion-safe:ease-linear ${className}`}
      style={{ ...tileBox(x, y), transitionDuration: `${moveMs}ms` }}
    >
      <div className={`absolute inset-[6%] overflow-hidden rounded-full border-[0.25cqw] bg-black ${ringClass}`}>
        {character && <PixelatedImage path={character.img} width={20} className="w-full" />}
      </div>
      {children}
    </div>
  )
}

/**
 * @param {{
 *   state: ReturnType<typeof import('../../hooks/usePartyRun.js').createRun>,
 *   castByName: Map<string, object>,
 * }} props
 */
function PartyRunMap({ state, castByName }) {
  const { map, level, tables, player, patrols, carrying, invincible, events } = state

  return (
    <div className="@container relative aspect-[24/14] w-full overflow-hidden border-2 border-stage-600 bg-black">
      <MapTiles map={map} labels={level.labels} />

      {/* Tables: checkered tablecloth, a party hat, the child and a patience bar */}
      {tables.map((table) => {
        const share = table.state === 'waiting' ? table.patience / level.patienceMs : 1
        return (
          <div key={`${table.x}-${table.y}`} className="absolute" style={tileBox(table.x, table.y)} aria-hidden="true">
            <div className="absolute inset-[8%] bg-[conic-gradient(#dc2626_25%,#f5f5f4_0_50%,#dc2626_0_75%,#f5f5f4_0)] bg-size-[1cqw_1cqw]" />
            <span className="absolute top-[8%] left-[30%] h-[45%] w-[40%] bg-[linear-gradient(90deg,#3b82f6_50%,#facc15_50%)] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
            {table.state !== 'empty' && (
              <div className="absolute -top-[75%] left-[15%] h-[80%] w-[70%]">
                <PixelChild color={table.state === 'happy' ? '#4ade80' : patienceColor(share)} />
              </div>
            )}
            {table.state === 'waiting' && (
              <div className="absolute -top-[100%] left-0 h-[14%] w-full bg-black/70">
                <div className="h-full" style={{ width: `${share * 100}%`, backgroundColor: patienceColor(share) }} />
              </div>
            )}
          </div>
        )
      })}

      {/* Patrolling animatronics */}
      {patrols.map((patrol) => (
        <Token
          key={patrol.name}
          character={castByName.get(patrol.name)}
          x={patrol.position.x}
          y={patrol.position.y}
          moveMs={1000 / currentSpeed(patrol)}
          ringClass={patrol.sprinting ? 'border-alarm' : 'border-stone-400'}
        />
      ))}

      {/* Freddy (blinks while invincible) with the cake he carries */}
      <Token
        character={castByName.get('Freddy Fazbear')}
        x={player.x}
        y={player.y}
        moveMs={STEP_MS}
        ringClass="border-spotlight"
        className={`z-20 ${invincible > 0 ? 'motion-safe:animate-blink-fast motion-reduce:opacity-60' : ''}`}
      >
        {carrying && <PixelCake className="absolute -top-[55%] left-[25%] w-1/2" />}
      </Token>

      {/* Red flash when Freddy is caught or a child gets upset */}
      {events.hit + events.upset > 0 && (
        <div key={events.hit + events.upset} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 animate-fade-out bg-alarm/40" />
      )}
    </div>
  )
}

export default PartyRunMap
