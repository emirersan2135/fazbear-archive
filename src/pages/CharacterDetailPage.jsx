// /animatronics/:id: one animatronic with its camera feed + defense detail,
// facts, recorded messages (quotes) and related Main Cast characters.
import { Link, useParams } from 'react-router-dom'
import { NotFoundError, getAllCharacters, getCharacter, getCharacterBio, getQuotesBy } from '../services/api.js'
import { getGameForCharacter, getWikiTitle, pickMainCast } from '../utils/mainCast.js'
import { hasRecordedMessages } from '../utils/characterFilters.js'
import { buildDossier } from '../utils/characterDossier.js'
import { useQuoteSpeakers } from '../hooks/useQuoteSpeakers.js'
import BiographyPanel from '../components/common/BiographyPanel.jsx'
import { formatCamLabel, formatYear, UNKNOWN } from '../utils/normalize.js'
import { getCameraForPath } from '../utils/cameras.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import DetailNav from '../components/common/DetailNav.jsx'
import DetailSkeleton from '../components/common/DetailSkeleton.jsx'
import SignalLost from '../components/common/SignalLost.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import FavoriteButton from '../components/common/FavoriteButton.jsx'
import { BUTTON_QUIET } from '../components/common/buttonStyles.js'
import SectionHeading from '../components/common/SectionHeading.jsx'
import Tag from '../components/common/Tag.jsx'
import ColorSwatches from '../components/common/ColorSwatches.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import CharacterCard from '../components/cards/CharacterCard.jsx'
import QuoteCard from '../components/cards/QuoteCard.jsx'
import DefenseFeed from '../components/defense/DefenseFeed.jsx'

const RELATED_LIMIT = 8
// The section camera (CAM 02 · Animatronics) comes from cameras.js, not hard-coded.
const SECTION_CAMERA = getCameraForPath('/animatronics')

/** "Toy" -> "/animatronics?type=Toy" (opens the list with that filter). */
const listLink = (param, value) => `/animatronics?${new URLSearchParams({ [param]: value })}`

function CharacterDetailPage() {
  const { id } = useParams()
  const characterRequest = useFetch((signal) => getCharacter(id, { signal }), [id])
  // Cached list: used for previous/next, the CAM number and related characters.
  const castRequest = useFetch((signal) => getAllCharacters({ signal }).then(pickMainCast), [])

  const character = characterRequest.data
  // Biography from the Fandom wiki. Runs on its own: the page never waits for it,
  // and if it fails the dossier is shown instead (bioRequest.error is ignored).
  const bioRequest = useFetch(
    (signal) => (character ? getCharacterBio(getWikiTitle(character), { signal }) : Promise.resolve(null)),
    [character?.name],
  )
  const speakers = useQuoteSpeakers() // cassette badges on related cards

  const notFound = characterRequest.error instanceof NotFoundError
  useDocumentTitle(character?.displayName ?? (notFound ? 'Signal lost' : 'Animatronic'))

  // Three different states: loading, "does not exist", and "could not load".
  if (characterRequest.loading) return <DetailSkeleton />
  if (notFound) return <SignalLost backTo="/animatronics" backLabel="Back to animatronics" />
  if (characterRequest.error) {
    return <ErrorMessage message={characterRequest.error.message} onRetry={characterRequest.retry} />
  }

  const mainCast = castRequest.data ?? []
  const index = mainCast.findIndex((member) => member.id === character.id)
  const inMainCast = index >= 0

  // Previous/next walk through the Main Cast order and wrap around at the ends.
  const neighbour = (offset) => {
    const other = mainCast[(index + offset + mainCast.length) % mainCast.length]
    return { to: `/animatronics/${other.id}`, label: other.displayName }
  }
  const camLabel = inMainCast ? `CAM ${String(index + 1).padStart(2, '0')}` : formatCamLabel(character.id)

  const game = getGameForCharacter(character.name)
  const others = mainCast.filter((member) => member.id !== character.id)
  const sameGame = game ? others.filter((member) => getGameForCharacter(member.name) === game) : []
  const sameType = others.filter((member) => member.type === character.type)

  return (
    <article>
      <DetailNav
        sectionLabel={`CAM ${SECTION_CAMERA.id} · ${SECTION_CAMERA.label}`}
        sectionTo={SECTION_CAMERA.path}
        currentLabel={character.displayName}
        previous={inMainCast ? neighbour(-1) : null}
        next={inMainCast ? neighbour(1) : null}
      />

      {/* Hero: camera feed left, facts right (stacked on mobile) */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* key: a new character starts with a fresh effect state */}
        <DefenseFeed key={character.id} character={character} camLabel={camLabel} />

        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display text-5xl leading-none text-spotlight sm:text-6xl">{character.displayName}</h1>
              {/* The real API name, only when it differs (e.g. "a.k.a. RWQFSFASXC") */}
              {character.displayName !== character.name && (
                <p className="mt-1 font-display text-xl leading-none text-stone-400">a.k.a. {character.name}</p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link to={`/compare?a=${character.id}`} className={BUTTON_QUIET}>
                Compare
              </Link>
              <FavoriteButton
                size="md"
                item={{
                  kind: 'animatronic',
                  id: character.id,
                  name: character.displayName,
                  subtitle: character.type,
                  img: character.img,
                }}
              />
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-stage-700 pt-6">
            <Fact label="Game">{game ?? UNKNOWN}</Fact>
            <Fact label="Type">
              {character.type === UNKNOWN ? (
                UNKNOWN
              ) : (
                <Tag variant="monitor" to={listLink('type', character.type)}>
                  {character.type}
                </Tag>
              )}
            </Fact>
            <Fact label="Animal">
              {character.animal === UNKNOWN ? (
                UNKNOWN
              ) : (
                <Tag to={listLink('animal', character.animal)}>{character.animal}</Tag>
              )}
            </Fact>
            <Fact label="Year">{formatYear(character.year)}</Fact>
            <Fact label="Colors">
              <ColorSwatches colors={character.color} />
            </Fact>
            <Fact label="Eye color">
              <ColorSwatches colors={character.eyeColor} />
            </Fact>
          </dl>

          <BiographyPanel
            loading={bioRequest.loading}
            bio={bioRequest.error ? null : bioRequest.data}
            requestedTitle={getWikiTitle(character)}
            fallbackText={buildDossier(character, game)}
          />
        </div>
      </div>

      {/* Quotes can be stored under the API name or the display name */}
      <RecordedMessages names={[character.name, character.displayName]} />

      <RelatedCharacters
        title="From the same game"
        characters={sameGame.slice(0, RELATED_LIMIT)}
        speakers={speakers}
      />
      <RelatedCharacters title="Same type" characters={sameType.slice(0, RELATED_LIMIT)} speakers={speakers} />
    </article>
  )
}

/** One row of the facts list. */
function Fact({ label, children }) {
  return (
    <>
      <dt className="font-display text-xl leading-6 text-stone-400">{label}</dt>
      <dd className="leading-6 text-stone-100">{children}</dd>
    </>
  )
}

/**
 * Quotes said by this character. Loading and errors stay inside this section,
 * so a failing quotes request never breaks the rest of the page.
 */
function RecordedMessages({ names }) {
  // A string as dependency: a new array on every render would refetch forever.
  const namesKey = names.join('|')
  const { data, loading, error, retry } = useFetch((signal) => getQuotesBy(names, { signal }), [namesKey])

  let content
  if (loading) {
    content = <p className="text-stone-400">Loading messages…</p>
  } else if (error) {
    content = (
      <p className="text-stone-400">
        Messages could not be loaded.{' '}
        <button
          type="button"
          onClick={retry}
          className="rounded text-monitor underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
        >
          Retry
        </button>
      </p>
    )
  } else if (data.length === 0) {
    content = <p className="text-stone-400">No recorded messages for this animatronic.</p>
  } else {
    content = (
      <ul className="grid gap-4 sm:grid-cols-2">
        {data.map((quote) => (
          <li key={quote.id} className="flex">
            <QuoteCard quote={quote} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section className="mt-12">
      <SectionHeading title="Recorded messages" />
      {content}
    </section>
  )
}

/** A related-characters section. Hidden when there is nobody to show. */
function RelatedCharacters({ title, characters, speakers }) {
  if (characters.length === 0) return null
  return (
    <section className="mt-12">
      <SectionHeading title={title} />
      <CardGrid>
        {characters.map((member) => (
          <CharacterCard
            key={member.id}
            character={member}
            hasMessages={hasRecordedMessages(member, speakers)}
          />
        ))}
      </CardGrid>
    </section>
  )
}

export default CharacterDetailPage
