// Card for one saved favorite. Favorites are stored in localStorage with
// { kind, id, name, subtitle, img }, so this card needs no API request: it maps
// that small object to EntityCard with the same look as the normal cards.
import EntityCard from './EntityCard.jsx'
import { getDisplayName } from '../../utils/mainCast.js'

// Card variant and detail page per kind.
const KIND_SETTINGS = {
  animatronic: { variant: 'portrait', path: '/animatronics' },
  location: { variant: 'feed', path: '/locations' },
  book: { variant: 'cover', path: '/books' },
}

/**
 * @param {{ item: { kind: string, id: number, name: string, subtitle: string, img: string } }} props
 */
function FavoriteCard({ item }) {
  const settings = KIND_SETTINGS[item.kind] ?? KIND_SETTINGS.animatronic
  // Older saves may contain the raw API name ("RWQFSFASXC"): show the display name.
  const title = item.kind === 'animatronic' ? getDisplayName(item.name) : item.name

  return (
    <EntityCard
      variant={settings.variant}
      to={`${settings.path}/${item.id}`}
      imagePath={item.img}
      imageAlt={title}
      title={title}
      subtitle={item.subtitle}
      favoriteItem={item}
    />
  )
}

export default FavoriteCard
