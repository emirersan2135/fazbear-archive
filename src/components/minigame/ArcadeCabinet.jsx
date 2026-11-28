// One arcade cabinet in the room, drawn with CSS: side art stripes, a lit
// marquee with the title, a screen in "attract mode" (a darkened pixel API
// image, blinking PRESS START, the HI-SCORE), a control panel with a joystick
// and two buttons, and a coin door. The whole cabinet is one real button.
import { formatScore } from '../../utils/arcadeGames.js'
import PixelatedImage from './PixelatedImage.jsx'

/**
 * @param {{
 *   game: (typeof import('../../utils/arcadeGames.js').ARCADE_GAMES)[number],
 *   attractCharacter?: { img: string },
 *   best: number,
 *   box: { x: number, y: number, w: number, h: number }, // percent of the room
 *   inserting: boolean,     // the coin is dropping into this cabinet right now
 *   onPlay: () => void,
 * }} props
 */
function ArcadeCabinet({ game, attractCharacter, best, box, inserting, onPlay }) {
  const { color, available } = game

  return (
    <button
      type="button"
      onClick={onPlay}
      disabled={!available}
      aria-label={available ? `Play ${game.name}` : `${game.name} (coming soon)`}
      // Inline style only for the position in the room.
      style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
      className="group absolute z-20 cursor-pointer focus-visible:outline-[0.3cqw] focus-visible:outline-offset-[0.4cqw] focus-visible:outline-monitor disabled:cursor-not-allowed"
    >
      {/* Side art stripes and the body */}
      <span aria-hidden="true" className={`absolute inset-y-[4%] left-0 w-[7%] ${color.stripe} opacity-80`} />
      <span aria-hidden="true" className={`absolute inset-y-[4%] right-0 w-[7%] ${color.stripe} opacity-80`} />
      <span
        aria-hidden="true"
        className="absolute inset-x-[5%] inset-y-0 border-[0.2cqw] border-black bg-[linear-gradient(180deg,#1c1a22,#101015_60%,#08080b)] shadow-[0_1cqw_2cqw_rgb(0_0_0/0.8)]"
      />

      {/* Marquee */}
      <span
        className={`absolute inset-x-[5%] top-0 grid h-[13%] place-items-center border-[0.2cqw] border-black px-[0.4cqw] ${color.marquee} transition-shadow ${color.glow}`}
      >
        <span className="font-pixel text-[0.72cqw] leading-tight text-stone-50 [text-shadow:0_0.15cqw_0_#000]">{game.title}</span>
      </span>

      {/* Screen in attract mode */}
      <span className="absolute inset-x-[11%] top-[16%] h-[33%] border-[0.4cqw] border-[#2a2833] bg-black shadow-[inset_0_0_1.5cqw_rgb(0_0_0)]">
        <span className="absolute inset-0 overflow-hidden brightness-75 transition-[filter] group-hover:brightness-125 group-focus-visible:brightness-125 group-disabled:brightness-50">
          {attractCharacter && (
            <PixelatedImage path={attractCharacter.img} width={24} className="absolute inset-0 m-auto h-[80%] w-auto opacity-50" />
          )}
          <span className="scanlines absolute inset-0" />
          <span className="absolute inset-x-0 top-[6%] text-center font-pixel text-[0.5cqw] text-spotlight">
            HI-SCORE {formatScore(best)}
          </span>
          <span
            className={`absolute inset-x-0 bottom-[8%] text-center font-pixel text-[0.6cqw] ${
              available ? 'text-stone-100 motion-safe:animate-blink motion-safe:group-hover:animate-blink-fast motion-safe:group-focus-visible:animate-blink-fast' : 'text-stone-400'
            }`}
          >
            {available ? 'PRESS START' : 'COMING SOON'}
          </span>
        </span>
      </span>

      {/* Control panel: joystick and two buttons */}
      <span
        aria-hidden="true"
        className="absolute inset-x-[2%] top-[51%] h-[10%] bg-[linear-gradient(180deg,#2b2935,#18171e)] [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]"
      >
        <span className="absolute top-[18%] left-[22%] h-[45%] w-[5%] rounded-full bg-stone-400" />
        <span className="absolute top-[8%] left-[19%] size-[2cqw] max-h-[45%] rounded-full bg-red-600" />
        <span className="absolute top-[40%] left-[56%] size-[1.3cqw] rounded-full bg-yellow-400" />
        <span className="absolute top-[40%] left-[72%] size-[1.3cqw] rounded-full bg-sky-400" />
      </span>

      {/* Coin door with a glowing slot */}
      <span aria-hidden="true" className="absolute inset-x-[28%] top-[70%] h-[19%] border-[0.2cqw] border-black bg-[#22202a]">
        <span className="absolute top-[22%] left-1/2 h-[18%] w-[16%] -translate-x-1/2 bg-orange-500 shadow-[0_0_1cqw_rgb(249_115_22/0.9)]" />
        <span className="absolute inset-x-0 bottom-[12%] text-center font-pixel text-[0.42cqw] leading-tight text-orange-300">
          INSERT
          <br />
          COIN
        </span>
        {inserting && (
          <span className="absolute top-[22%] left-1/2 size-[1.4cqw] animate-coin-drop rounded-full border-[0.2cqw] border-yellow-600 bg-yellow-300 motion-reduce:animate-fade-out" />
        )}
      </span>
    </button>
  )
}

export default ArcadeCabinet
