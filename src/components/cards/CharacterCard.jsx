// Card for one animatronic (Main Cast lists, favorites, related characters).
// Thin wrapper: maps a normalized character to EntityCard.
import EntityCard from './EntityCard.jsx'
import CassetteBadge from '../common/CassetteBadge.jsx'
import { formatYear } from '../../utils/normalize.js'

/**
 * @param {{
 *   character: ReturnType<typeof import('../../utils/normalize.js').normalizeCharacter>,
 *   hasMessages?: boolean,   // show the cassette badge (has quotes in the API)
 * }} props
 */
function CharacterCard({ character, hasMessages = false }) {
  // Show the API name only when the display name is different (e.g. RWQFSFASXC).
  const aka = character.displayName !== character.name ? character.name : undefined

  return (
    <EntityCard
      variant="portrait"
      to={`/animatronics/${character.id}`}
      imagePath={character.img}
      imageAlt={character.displayName}
      title={character.displayName}
      aka={aka}
      subtitle={formatYear(character.year)}
      badge={hasMessages ? <CassetteBadge /> : null}
      // Type and animal are plain labels on the card. The whole card is a link,
      // and a link inside a link is invalid HTML (browsers break the markup and
      // keyboard focus gets confusing). On the detail page these same tags are
      // real links to /animatronics?type=... and /animatronics?animal=...
      tags={[
        { label: character.type, variant: 'monitor' },
        { label: character.animal, variant: 'default' },
      ]}
      favoriteItem={{
        kind: 'animatronic',
        id: character.id,
        name: character.displayName,
        subtitle: character.type,
        img: character.img,
      }}
    />
  )
}

export default CharacterCard
