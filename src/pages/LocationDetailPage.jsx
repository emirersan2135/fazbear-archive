// /locations/:id: one location as a live camera feed, its facts, a generated
// camera map of its game, the Main Cast animatronics from that game and the
// other locations of the game.
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { NotFoundError, getAllCharacters, getAllLocations, getLocation, getLocationSummary } from '../services/api.js'
import { buildLocationDossier } from '../utils/locationDossier.js'
import BiographyPanel from '../components/common/BiographyPanel.jsx'
import { buildLocationCameraIds, getGameKey, layoutCameraMap } from '../utils/locationCameras.js'
import { getGameForCharacter, pickMainCast } from '../utils/mainCast.js'
import { isSameGame } from '../utils/gameNames.js'
import { getCameraForPath } from '../utils/cameras.js'
import { UNKNOWN } from '../utils/normalize.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import DetailNav from '../components/common/DetailNav.jsx'
import DetailSkeleton from '../components/common/DetailSkeleton.jsx'
import SignalLost from '../components/common/SignalLost.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import InlineError from '../components/common/InlineError.jsx'
import FavoriteButton from '../components/common/FavoriteButton.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import CameraMap from '../components/common/CameraMap.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import CharacterCard from '../components/cards/CharacterCard.jsx'
import LocationCard from '../components/cards/LocationCard.jsx'
import LocationFeed from '../components/locations/LocationFeed.jsx'

// "CAM 03 · Locations" comes from cameras.js, not hard-coded.
const SECTION_CAMERA = getCameraForPath('/locations')

function LocationDetailPage() {
  const { id } = useParams()
  const locationRequest = useFetch((signal) => getLocation(id, { signal }), [id])
  // Cached lists: same-game locations, camera ids, previous/next, characters.
  const allRequest = useFetch((signal) => getAllLocations({ signal }), [])
  const castRequest = useFetch((signal) => getAllCharacters({ signal }).then(pickMainCast), [])

  const location = locationRequest.data
  const allLocations = allRequest.data
  const cameraIds = useMemo(() => buildLocationCameraIds(allLocations ?? []), [allLocations])

  // Wiki description. Whether the name is ambiguous ("Freddy Fazbear's Pizza"
  // exists in several games) is only known once the full list has loaded, so
  // we wait for it: an ambiguous name must never get the exact-title article.
  // If the list failed, the name counts as ambiguous (the safe search by name +
  // game), so the summary never waits forever.
  let ambiguousName = null
  if (allLocations) ambiguousName = allLocations.filter((other) => location && other.name === location.name).length > 1
  else if (allRequest.error) ambiguousName = true
  const summaryRequest = useFetch(
    (signal) =>
      location && ambiguousName !== null
        ? getLocationSummary(location, { signal, ambiguousName })
        : Promise.resolve(null),
    [location?.id, ambiguousName],
  )

  const notFound = locationRequest.error instanceof NotFoundError
  useDocumentTitle(location?.name ?? (notFound ? 'Signal lost' : 'Location'))

  if (locationRequest.loading) return <DetailSkeleton aspect="video" />
  if (notFound) return <SignalLost backTo="/locations" backLabel="Back to locations" />
  if (locationRequest.error) {
    return <ErrorMessage message={locationRequest.error.message} onRetry={locationRequest.retry} />
  }

  // Same game = same game key (game number), sorted like the camera ids.
  const gameKey = getGameKey(location)
  const sameGame = (allLocations ?? [])
    .filter((other) => getGameKey(other) === gameKey)
    .sort((a, b) => a.id - b.id)
  const index = sameGame.findIndex((other) => other.id === location.id)
  const cameraId = cameraIds.get(location.id) ?? '??'

  // Previous/next inside the same game, wrapping around. Hidden for a single location.
  const neighbour = (offset) => {
    const other = sameGame[(index + offset + sameGame.length) % sameGame.length]
    return { to: `/locations/${other.id}`, label: other.name }
  }
  const canStep = index >= 0 && sameGame.length > 1

  const map = sameGame.length > 0 ? layoutCameraMap(sameGame, cameraIds) : null
  const others = sameGame.filter((other) => other.id !== location.id)
  // Only exact game matches (after cleaning the names): never a wrong character.
  const characters = (castRequest.data ?? []).filter((character) =>
    isSameGame(getGameForCharacter(character.name), location.game),
  )

  return (
    <article>
      <DetailNav
        sectionLabel={`CAM ${SECTION_CAMERA.id} · ${SECTION_CAMERA.label}`}
        sectionTo={SECTION_CAMERA.path}
        currentLabel={location.name}
        previous={canStep ? neighbour(-1) : null}
        next={canStep ? neighbour(1) : null}
      />

      {/* Feed + info: side by side on large screens, stacked below */}
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        {/* key: a new location mounts a fresh feed (clock restarts, static burst plays) */}
        <LocationFeed key={location.id} location={location} cameraId={cameraId} />

        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-4xl leading-none text-spotlight sm:text-5xl">{location.name}</h1>
            <FavoriteButton
              size="md"
              item={{ kind: 'location', id: location.id, name: location.name, subtitle: location.game, img: location.img }}
            />
          </div>
          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-stage-700 pt-6">
            <dt className="font-display text-xl leading-6 text-stone-400">Game</dt>
            <dd className="leading-6 text-stone-100">{location.game}</dd>
            <dt className="font-display text-xl leading-6 text-stone-400">Game number</dt>
            <dd className="leading-6 text-stone-100">{location.gameNumber ?? UNKNOWN}</dd>
            <dt className="font-display text-xl leading-6 text-stone-400">Camera</dt>
            <dd className="font-display text-xl leading-6 text-monitor">CAM {cameraId}</dd>
          </dl>

          <BiographyPanel
            heading="SITE REPORT"
            fallbackLabel="Camera log"
            loading={summaryRequest.loading || ambiguousName === null}
            bio={summaryRequest.error ? null : summaryRequest.data}
            requestedTitle={location.name}
            fallbackText={buildLocationDossier(location, cameraId, sameGame.length)}
          />
        </div>
      </div>

      {map && (
        <section className="mt-12">
          <SectionHeading title="Camera map" />
          <div className="mx-auto max-w-2xl">
            <CameraMap
              cameras={map.cameras}
              activeId={cameraId}
              rooms={map.rooms}
              lines={map.lines}
              office={map.office}
              title={location.game.toUpperCase()}
              // Many rows (e.g. FNaF World) need the taller map so buttons don't overlap.
              size={map.rowCount > 3 ? 'full' : 'compact'}
            />
            <p className="mt-2 text-xs text-stone-500">Generated floor plan: the API has no real maps.</p>

            {/* The same cameras as a plain list of links */}
            <nav aria-label="Cameras in this game" className="mt-4">
              <ul className="grid gap-2 sm:grid-cols-2">
                {map.cameras.map((camera) => {
                  const active = camera.id === cameraId
                  return (
                    <li key={camera.id}>
                      <Link
                        to={camera.to}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-11 items-center gap-3 border px-3 text-sm focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none ${
                          active ? 'border-monitor text-monitor' : 'border-stage-600 text-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <span className="shrink-0 font-display text-base text-stone-400">CAM {camera.id}</span>
                        <span className="truncate">{camera.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>
        </section>
      )}

      {(allRequest.error || castRequest.error) && (
        <InlineError
          className="mt-12"
          message="The camera map and related records could not be loaded."
          onRetry={() => [allRequest, castRequest].forEach((request) => request.error && request.retry())}
        />
      )}

      {characters.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="Animatronics from this game" />
          <CardGrid>
            {characters.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </CardGrid>
        </section>
      )}

      {others.length > 0 && (
        <section className="mt-12">
          <SectionHeading title="Other locations in this game" />
          <CardGrid columns="feed">
            {others.map((other) => (
              <LocationCard key={other.id} location={other} cameraId={cameraIds.get(other.id)} />
            ))}
          </CardGrid>
        </section>
      )}
    </article>
  )
}

export default LocationDetailPage
