// The Fazbear Arcade room, drawn with CSS and SVG: a dark brick wall with a
// checkered stripe, a blue/black tiled floor in perspective, a green neon
// "ARCADE" sign, a neon ring around Freddy's API image, a "PARTY!" poster, a
// "PRIZES!" prize counter (plushies you win in the games), a jukebox, a bench
// and the four cabinets. Colored light pools on the floor and faint film grain.
// The only characters in the room are the API's own images.
//
// A note from me: FNaF hid its darkest story in little 8-bit minigames that
// play between the nights, and later games even had their own arcades. So the
// Minigame page is an arcade room: walk up to a cabinet, insert a coin, play.
import ApiImage from '../common/ApiImage.jsx'
import WideScene from '../common/WideScene.jsx'
import { ARCADE_GAMES } from '../../utils/arcadeGames.js'
import ArcadeCabinet from './ArcadeCabinet.jsx'
import PixelatedImage from './PixelatedImage.jsx'
import Jukebox from './Jukebox.jsx'

// Cabinet boxes (percent of the room), in ARCADE_GAMES order.
const CABINET_BOXES = [
  { x: 37, y: 27, w: 13, h: 67 },
  { x: 52, y: 27, w: 13, h: 67 },
  { x: 67, y: 27, w: 13, h: 67 },
  { x: 82, y: 27, w: 13, h: 67 },
]

/** Dark brick wall as an SVG pattern (two rows of offset bricks). */
function BrickWall() {
  return (
    <svg aria-hidden="true" className="absolute inset-x-0 top-0 h-[62%] w-full" preserveAspectRatio="none">
      <defs>
        <pattern id="arcade-bricks" width="48" height="24" patternUnits="userSpaceOnUse">
          <rect width="48" height="24" fill="#110d10" />
          <rect x="1" y="1" width="46" height="10" fill="#2a1a1d" />
          <rect x="-23" y="13" width="46" height="10" fill="#24171a" />
          <rect x="25" y="13" width="46" height="10" fill="#2d1c20" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#arcade-bricks)" />
    </svg>
  )
}

/**
 * The glass "PRIZES!" counter (a button): 8 slots on 4 shelves, one per prize
 * (see prizes.js). Won prizes show the plush (a pixelated API image) with a
 * soft glow; locked ones the same image dark and blurred with a "?" on top
 * (never a pure black shape: some API images are opaque rectangles).
 */
function PrizeMachine({ prizes, castByName, onOpen }) {
  const wonCount = prizes.filter((prize) => prize.won).length
  const shelves = [prizes.slice(0, 2), prizes.slice(2, 4), prizes.slice(4, 6), prizes.slice(6, 8)]
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Prize counter, ${wonCount} of ${prizes.length} prizes won`}
      className="group absolute top-[24%] left-[3%] z-10 h-[64%] w-[13%] cursor-pointer border-[0.3cqw] border-black bg-[#5b1218] p-[0.6cqw] focus-visible:outline-[0.3cqw] focus-visible:outline-offset-[0.4cqw] focus-visible:outline-monitor"
    >
      <span aria-hidden="true" className="mb-[0.5cqw] block text-center font-pixel text-[1cqw] text-yellow-300 [text-shadow:0_0_0.8cqw_rgb(253_224_71/0.8)] group-hover:brightness-125">
        PRIZES!
      </span>
      <span aria-hidden="true" className="relative flex h-[82%] flex-col justify-around border-[0.3cqw] border-stone-700 bg-[#0d0f18]">
        {shelves.map((shelf, index) => (
          <span key={index} className="flex items-end justify-around border-b-[0.4cqw] border-stone-500 px-[0.4cqw]">
            {shelf.map((prize) => {
              const character = castByName.get(prize.plush)
              return (
                <span key={prize.id} className="relative grid h-[4cqw] w-[3cqw] place-items-center">
                  {character && (
                    <PixelatedImage
                      path={character.img}
                      width={16}
                      className={`h-full w-auto ${prize.won ? 'drop-shadow-[0_0_0.5cqw_rgb(253_224_71/0.8)]' : 'blur-[1px] brightness-[0.3]'}`}
                    />
                  )}
                  {!prize.won && <span className="absolute font-pixel text-[0.9cqw] text-stone-300">?</span>}
                </span>
              )
            })}
          </span>
        ))}
        {/* Glass reflection */}
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.12),transparent_35%,transparent_60%,rgb(255_255_255/0.06))]" />
      </span>
      <span aria-hidden="true" className="mx-auto mt-[0.5cqw] block h-[4%] w-1/3 bg-black" />
    </button>
  )
}

/**
 * @param {{
 *   castByName: Map<string, object>,
 *   bestScores: Record<string, number>,
 *   insertingId: string | null,
 *   onPlay: (game: object) => void,
 *   jukeboxPlaying: boolean,
 *   onOpenJukebox: () => void,
 *   prizes: Array<{ id: string, plush: string, won: boolean }>,
 *   onOpenPrizes: () => void,
 * }} props
 */
function ArcadeRoom({ castByName, bestScores, insertingId, onPlay, jukeboxPlaying, onOpenJukebox, prizes, onOpenPrizes }) {
  const freddy = castByName.get('Freddy Fazbear')

  return (
    <WideScene sceneClassName="bg-[#07060a]">
      <BrickWall />
      {/* Checkered stripe across the middle of the wall */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[38%] h-[5%] bg-[conic-gradient(#d6d3d1_25%,#0b0b0b_0_50%,#d6d3d1_0_75%,#0b0b0b_0)] bg-size-[2.2cqw_2.2cqw] opacity-50"
      />
      {/* Blue/black tiles in perspective (rotated back like a floor) */}
      <div aria-hidden="true" className="absolute inset-x-0 top-[62%] bottom-0 overflow-hidden">
        <div className="absolute inset-x-[-60%] top-0 h-[260%] origin-top bg-[conic-gradient(#1e3a8a_25%,#05060c_0_50%,#1e3a8a_0_75%,#05060c_0)] bg-size-[7cqw_7cqw] opacity-70 [transform:perspective(40cqw)_rotateX(62deg)]" />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 top-[61.5%] h-[1%] bg-black" />

      {/* Green neon "ARCADE" sign (flickers, never with reduced motion) */}
      <div
        aria-hidden="true"
        className="absolute top-[6%] left-[3%] grid h-[14%] w-[22%] place-items-center rounded-[1cqw] border-[0.35cqw] border-monitor shadow-[0_0_1.5cqw_rgb(91_240_138/0.7),inset_0_0_1.2cqw_rgb(91_240_138/0.5)] motion-safe:animate-flicker"
      >
        <span className="font-pixel text-[3cqw] leading-none text-monitor [text-shadow:0_0_0.6cqw_#5bf08a,0_0_1.6cqw_#5bf08a]">ARCADE</span>
      </div>

      {/* "PARTY!" poster with a darkened API image */}
      <div aria-hidden="true" className="absolute top-[7%] left-[27%] h-[24%] w-[7.5%] -rotate-2 border-[0.25cqw] border-[#3b2a12] bg-[#2a1f4a] p-[0.4cqw]">
        <p className="text-center font-pixel text-[0.85cqw] text-pink-300">PARTY!</p>
        {freddy && <ApiImage path={freddy.img} alt="" aspect="portrait" fit="cover" imgClassName="brightness-50 saturate-50" />}
      </div>

      {/* Neon ring around Freddy's API image */}
      {freddy && (
        <div
          aria-hidden="true"
          className="absolute top-[4%] left-[87%] aspect-square w-[8%] overflow-hidden rounded-full border-[0.35cqw] border-pink-400 shadow-[0_0_1.5cqw_rgb(244_114_182/0.8),inset_0_0_1cqw_rgb(244_114_182/0.6)] motion-safe:animate-flicker"
        >
          <ApiImage path={freddy.img} alt="" aspect="none" fit="cover" className="size-full" imgClassName="brightness-75" />
        </div>
      )}

      <PrizeMachine prizes={prizes} castByName={castByName} onOpen={onOpenPrizes} />

      {/* Jukebox between the prize machine and the cabinets, above the bench */}
      <Jukebox playing={jukeboxPlaying} onOpen={onOpenJukebox} box={{ x: 19, y: 30, w: 8, h: 37 }} />

      {/* Wooden bench */}
      <div aria-hidden="true" className="absolute top-[70%] left-[18%] z-10 h-[9%] w-[16%]">
        <span className="absolute inset-x-0 top-0 h-[30%] rounded-sm bg-[linear-gradient(180deg,#7c4a24,#4a2a12)]" />
        <span className="absolute top-[30%] left-[8%] h-[70%] w-[6%] bg-[#3a210e]" />
        <span className="absolute top-[30%] right-[8%] h-[70%] w-[6%] bg-[#3a210e]" />
      </div>

      {/* Light pools on the floor under the signs and machines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-screen">
        <span className="absolute top-[60%] left-[0%] h-[30%] w-[30%] bg-[radial-gradient(ellipse_at_center,rgb(91_240_138/0.18),transparent_70%)]" />
        <span className="absolute top-[78%] left-[1%] h-[22%] w-[18%] bg-[radial-gradient(ellipse_at_center,rgb(248_113_113/0.2),transparent_70%)]" />
        {ARCADE_GAMES.map((game, index) => (
          <span
            key={game.id}
            className={`absolute top-[84%] h-[18%] ${game.color.pool}`}
            style={{ left: `${CABINET_BOXES[index].x - 3}%`, width: `${CABINET_BOXES[index].w + 6}%` }}
          />
        ))}
      </div>

      {ARCADE_GAMES.map((game, index) => (
        <ArcadeCabinet
          key={game.id}
          game={game}
          attractCharacter={castByName.get(game.attract)}
          best={bestScores[game.id] ?? 0}
          box={CABINET_BOXES[index]}
          inserting={insertingId === game.id}
          onPlay={() => onPlay(game)}
        />
      ))}

      {/* Mood: vignette and faint film grain */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_75%_75%_at_50%_45%,transparent_45%,rgb(0_0_0/0.75)_100%)]" />
      <div aria-hidden="true" className="tv-static pointer-events-none absolute inset-[-10%] z-30 opacity-30 motion-safe:animate-noise" />
    </WideScene>
  )
}

export default ArcadeRoom
