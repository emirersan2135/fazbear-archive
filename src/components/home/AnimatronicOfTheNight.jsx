// "Animatronic of the night": one Main Cast character, the same for the whole
// browser session (see utils/animatronicOfTheNight.js), with its game, type
// and the defense that keeps it away.
import { Link } from 'react-router-dom'
import ApiImage from '../common/ApiImage.jsx'
import Tag from '../common/Tag.jsx'
import { BUTTON_SPOTLIGHT } from '../common/buttonStyles.js'
import { getGameForCharacter } from '../../utils/mainCast.js'
import { getDefenseForCharacter } from '../../utils/defenses.js'

/**
 * @param {{ character: object | null, loading: boolean }} props
 */
function AnimatronicOfTheNight({ character, loading }) {
  if (!character) {
    // Loading: a quiet skeleton. Failed: the section is simply left out.
    return loading ? <div aria-hidden="true" className="h-72 rounded border border-stage-700 bg-stage-900 motion-safe:animate-pulse" /> : null
  }

  const game = getGameForCharacter(character.name)
  const defense = getDefenseForCharacter(character)

  return (
    <section
      aria-labelledby="aotn-title"
      className="grid overflow-hidden rounded border-2 border-stage-600 bg-stage-900 md:grid-cols-[2fr_3fr]"
    >
      <div className="relative bg-stage-950 bg-[radial-gradient(ellipse_at_50%_0%,rgb(246_185_59/0.28),transparent_70%)]">
        <ApiImage path={character.img} alt={character.displayName} aspect="square" className="p-6" />
        <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
      </div>
      <div className="flex flex-col justify-center gap-3 p-6">
        <p className="font-display text-xl leading-none text-monitor">Animatronic of the night</p>
        <h2 id="aotn-title" className="font-display text-5xl leading-none text-spotlight">
          {character.displayName}
        </h2>
        <div className="flex flex-wrap gap-2">
          {game && <Tag>{game}</Tag>}
          <Tag variant="monitor">{character.type}</Tag>
        </div>
        <p className="text-stone-300">
          Survive it with: <strong className="text-stone-100">{defense.toolName}</strong>
        </p>
        <div>
          <Link to={`/animatronics/${character.id}`} className={BUTTON_SPOTLIGHT}>
            Open the file
          </Link>
        </div>
      </div>
    </section>
  )
}

export default AnimatronicOfTheNight
