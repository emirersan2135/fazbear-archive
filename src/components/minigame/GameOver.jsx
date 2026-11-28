// End screen of a game: "6 AM – YOU SURVIVED!" or a glitching "GAME OVER",
// the score, the best score and PLAY AGAIN / EXIT.
import GlitchText from '../common/GlitchText.jsx'
import { BUTTON_PIXEL, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { formatScore } from '../../utils/arcadeGames.js'
import PixelBanner from './PixelBanner.jsx'

/**
 * @param {{
 *   won: boolean,
 *   wonText?: string,      // the banner when won (default "6 AM – YOU SURVIVED!")
 *   reason?: string,       // e.g. "POWER OUT" (shown above GAME OVER)
 *   score: number,
 *   best: number,          // best score before this game
 *   onPlayAgain: () => void,
 *   onExit: () => void,
 *   children?: import('react').ReactNode, // extra details (e.g. lives and power left)
 * }} props
 */
function GameOver({ won, wonText = '6 AM – YOU SURVIVED!', reason, score, best, onPlayAgain, onExit, children }) {
  const newBest = score > best

  return (
    <div className="flex flex-col items-center gap-5 py-6 text-center">
      {won ? (
        <PixelBanner text={wonText} tone="good" />
      ) : (
        <>
          {reason && <p className="font-pixel text-xs text-alarm sm:text-sm">{reason}</p>}
          <GlitchText text="GAME OVER" animated={!prefersReducedMotion()} className="text-6xl leading-none sm:text-8xl" />
          <span className="sr-only">Game over</span>
        </>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 font-pixel text-[10px] sm:text-xs">
        <dt className="text-right text-stone-500">SCORE</dt>
        <dd className="text-left text-stone-100">{formatScore(score)}</dd>
        <dt className="text-right text-stone-500">HI-SCORE</dt>
        <dd className="text-left text-spotlight">{formatScore(Math.max(best, score))}</dd>
      </dl>
      {newBest && <p className="font-pixel text-[10px] text-spotlight motion-safe:animate-blink sm:text-xs">NEW HI-SCORE!</p>}
      {children}

      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onPlayAgain} className={BUTTON_PIXEL_GO}>
          Play again
        </button>
        <button type="button" onClick={onExit} className={BUTTON_PIXEL}>
          Exit
        </button>
      </div>
    </div>
  )
}

export default GameOver
