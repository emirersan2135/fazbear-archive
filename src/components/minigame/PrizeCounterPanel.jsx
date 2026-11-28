// The content of the "Prize counter" modal: the 8 plushies in a grid with the
// character, the game and the goal. Won ones say WON; locked ones are dark and
// blurred, and their goal is the hint.
import { ARCADE_GAMES } from '../../utils/arcadeGames.js'
import PixelatedImage from './PixelatedImage.jsx'

/**
 * @param {{ prizes: Array<{ id: string, game: string, plush: string, goal: string, won: boolean }>, castByName: Map<string, object> }} props
 */
function PrizeCounterPanel({ prizes, castByName }) {
  const wonCount = prizes.filter((prize) => prize.won).length
  return (
    <div className="pixel-frame space-y-4 bg-black p-4 sm:p-6">
      <p className="font-pixel text-xs text-spotlight">
        {wonCount} / {prizes.length} prizes
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {prizes.map((prize) => {
          const character = castByName.get(prize.plush)
          const game = ARCADE_GAMES.find((arcadeGame) => arcadeGame.id === prize.game)
          return (
            <li key={prize.id} className={`flex flex-col items-center gap-2 border-2 p-3 text-center ${prize.won ? 'border-spotlight' : 'border-stage-700'}`}>
              <span className="relative grid h-20 place-items-center">
                {character && (
                  <PixelatedImage
                    path={character.img}
                    width={24}
                    label={prize.won ? `${character.displayName} plush` : undefined}
                    className={`h-full w-auto ${prize.won ? 'drop-shadow-[0_0_8px_rgb(253_224_71/0.7)]' : 'blur-[2px] brightness-[0.3]'}`}
                  />
                )}
                {!prize.won && <span className="absolute font-pixel text-lg text-stone-300">?</span>}
              </span>
              <p className="font-display text-xl leading-none text-stone-100">{character?.displayName ?? prize.plush}</p>
              <p className="font-pixel text-[8px] text-stone-500">{game?.title}</p>
              {prize.won ? (
                <p className="font-pixel text-[10px] text-spotlight">WON</p>
              ) : (
                <p className="text-base text-stone-400 pointer-fine:lg:text-xs">{prize.goal}</p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default PrizeCounterPanel
