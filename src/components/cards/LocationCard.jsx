// Card for one location, styled as a CCTV camera feed.
// Thin wrapper: maps a normalized location to EntityCard.
import EntityCard from './EntityCard.jsx'
import { formatCamLabel } from '../../utils/normalize.js'

/**
 * @param {{ location: ReturnType<typeof import('../../utils/normalize.js').normalizeLocation> }} props
 */
function LocationCard({ location }) {
  return (
    <EntityCard
      variant="feed"
      camLabel={formatCamLabel(location.id)}
      to={`/locations/${location.id}`}
      imagePath={location.img}
      imageAlt={`${location.name} (${location.game})`}
      title={location.name}
      subtitle={location.game}
      favoriteItem={{
        kind: 'location',
        id: location.id,
        name: location.name,
        subtitle: location.game,
        img: location.img,
      }}
    />
  )
}

export default LocationCard
