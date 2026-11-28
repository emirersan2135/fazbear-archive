// / (home): the security office. A short 8-bit title bar, the intro (visible
// without clicking), the office scene and links to the main sections.
// Everything narrative opens from objects in the office in ONE shared Modal.
// The page fetches the data (all cached) and passes it down as props.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllBooks, getAllCharacters, getAllLocations, getAllQuotes } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import { groupLocationsByGame } from '../utils/locationCameras.js'
import { CAMERAS } from '../utils/cameras.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useCameraMap } from '../context/CameraMapContext.jsx'
import {
  HELP_WANTED,
  INTRO_BODY,
  INTRO_HEADING,
  LORE_CLIPPINGS,
  LORE_HEADING,
  LORE_SUBHEADING,
  SERIES_FACTS,
  WIKI_NAVIGATION,
} from '../content/homeContent.js'
import PixelDialog from '../components/common/PixelDialog.jsx'
import Modal from '../components/common/Modal.jsx'
import CameraButton from '../components/common/CameraButton.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import { BUTTON_PIXEL_PRIMARY, BUTTON_PIXEL_SECONDARY } from '../components/common/buttonStyles.js'
import OfficeScene from '../components/office/OfficeScene.jsx'
import NewspaperPage from '../components/home/NewspaperPage.jsx'
import ClassifiedsPage from '../components/home/ClassifiedsPage.jsx'
import NightShiftContract from '../components/home/NightShiftContract.jsx'
import PhoneGuyCall from '../components/home/PhoneGuyCall.jsx'
import EmployeeHandbook from '../components/home/EmployeeHandbook.jsx'
import GlitchingTitle from '../components/home/GlitchingTitle.jsx'
import StarRow from '../components/achievements/StarRow.jsx'
import CharacterFileModal from '../components/home/CharacterFileModal.jsx'

// "Five Nights at Freddy's Wiki: Survive the Night, Uncover the Truth" -> two lines.
const [TITLE, SUBTITLE] = INTRO_HEADING.split(':').map((part) => part.trim())

const PHONE_DELAY_MS = 5000
const PHONE_SESSION_KEY = 'fazbear-phone-call:v1'

// The automatic call happens once per browser session (the desk phone can always replay it).
function phoneAlreadyRang() {
  try {
    return sessionStorage.getItem(PHONE_SESSION_KEY) === '1'
  } catch {
    return false
  }
}
function rememberPhoneRang() {
  try {
    sessionStorage.setItem(PHONE_SESSION_KEY, '1')
  } catch {
    // Storage unavailable: the call may ring again next visit, which is fine.
  }
}

const findByName = (characters, name) => characters.find((character) => character.name === name)
const countOf = (request) => ({ value: request.data?.length, loading: request.loading, error: request.error })

function HomePage() {
  useDocumentTitle() // the full site title
  const { count: favoritesCount } = useFavorites()
  const { openMap } = useCameraMap()

  const castRequest = useFetch((signal) => getAllCharacters({ signal }).then(pickMainCast), [])
  const locationsRequest = useFetch((signal) => getAllLocations({ signal }), [])
  const booksRequest = useFetch((signal) => getAllBooks({ signal }), [])
  const quotesRequest = useFetch((signal) => getAllQuotes({ signal }), [])

  const mainCast = useMemo(() => castRequest.data ?? [], [castRequest.data])
  const cast = {
    freddy: findByName(mainCast, 'Freddy Fazbear'),
    bonnie: findByName(mainCast, 'Bonnie'),
    chica: findByName(mainCast, 'Chica'),
    foxy: findByName(mainCast, 'Foxy'),
  }
  // Only Phone Guy's own messages, in API order.
  const phoneMessages = useMemo(
    () =>
      (quotesRequest.data ?? [])
        .filter((quote) => quote.said.toLowerCase() === 'phone guy')
        .sort((a, b) => a.id - b.id),
    [quotesRequest.data],
  )
  const games = useMemo(() => groupLocationsByGame(locationsRequest.data ?? []), [locationsRequest.data])

  // The office works without data (it is drawn with code), so the page never
  // waits for it: a short status line while loading, an error box with Retry
  // (which repeats only the failed requests) if something could not load.
  const requests = [castRequest, locationsRequest, booksRequest, quotesRequest]
  const failedRequests = requests.filter((request) => request.error)
  const retryFailed = () => failedRequests.forEach((request) => request.retry())

  // Which modal is open: null, or { type, index?, name? }. One Modal shows all of them.
  const [modal, setModal] = useState(null)
  const closeModal = () => setModal(null)
  const openClipping = (index) => setModal({ type: 'clipping', index })
  const openPhone = () => phoneMessages.length > 0 && setModal({ type: 'phone' })

  // "Use the doors and lights": a new number makes the scene focus the left
  // DOOR button and highlight both door panels again.
  const [doorsHintKey, setDoorsHintKey] = useState(0)

  // The hint chips under the scene are real shortcuts.
  const hints = [
    { label: 'Click the newspapers', onClick: () => openClipping(0) },
    { label: 'Sign the contract', onClick: () => setModal({ type: 'contract' }) },
    { label: 'Answer the phone', onClick: openPhone, disabled: phoneMessages.length === 0 },
    { label: 'Use the doors and lights', onClick: () => setDoorsHintKey((key) => key + 1) },
  ]

  // Phone Guy calls ~5 s after the page opens, once per session, and only when
  // his messages loaded and no other modal is open.
  const openedAt = useRef(Date.now())
  useEffect(() => {
    if (modal !== null || phoneMessages.length === 0 || phoneAlreadyRang()) return undefined
    const wait = Math.max(0, PHONE_DELAY_MS - (Date.now() - openedAt.current))
    const timeoutId = setTimeout(() => {
      rememberPhoneRang()
      setModal({ type: 'phone' })
    }, wait)
    return () => clearTimeout(timeoutId)
  }, [modal, phoneMessages.length])

  // The CRT monitor opens the navbar's own camera map and moves focus into it.
  function openMonitor() {
    openMap()
    requestAnimationFrame(() => document.querySelector('#camera-map-panel a')?.focus())
  }

  function renderModalContent() {
    if (modal.type === 'character') {
      const character = cast[modal.name]
      return {
        title: 'Personnel file',
        size: 'lg',
        content: character ? <CharacterFileModal character={character} onNavigate={closeModal} /> : null,
      }
    }
    if (modal.type === 'clipping') {
      const total = LORE_CLIPPINGS.length
      const clipping = LORE_CLIPPINGS[modal.index]
      return {
        title: 'Newspaper',
        size: 'lg',
        content: (
          <NewspaperPage
            clipping={clipping}
            index={modal.index}
            total={total}
            photo={clipping.photo.map((name) => findByName(mainCast, name)).filter(Boolean)}
            loreHeading={LORE_HEADING}
            loreSubheading={LORE_SUBHEADING}
            onPrevious={() => openClipping((modal.index - 1 + total) % total)}
            onNext={() => openClipping((modal.index + 1) % total)}
          />
        ),
      }
    }
    if (modal.type === 'classifieds') {
      return {
        title: 'Help wanted',
        size: 'md',
        content: <ClassifiedsPage ad={HELP_WANTED} onSign={() => setModal({ type: 'contract' })} />,
      }
    }
    if (modal.type === 'contract') {
      return { title: 'Night shift contract', size: 'md', content: <NightShiftContract onClose={closeModal} /> }
    }
    if (modal.type === 'phone') {
      return { title: 'Phone', size: 'md', content: <PhoneGuyCall messages={phoneMessages} onClose={closeModal} /> }
    }
    return {
      title: 'Employee handbook',
      size: 'lg',
      content: (
        <EmployeeHandbook
          heading={INTRO_HEADING}
          pages={INTRO_BODY}
          infobox={{
            facts: SERIES_FACTS,
            counts: [
              { label: 'Main Cast animatronics', request: countOf(castRequest) },
              { label: 'Locations', request: countOf(locationsRequest) },
              { label: 'Books', request: countOf(booksRequest) },
              { label: 'Recorded messages', request: countOf(quotesRequest) },
            ],
            games,
            gamesLoading: locationsRequest.loading,
          }}
          wikiNavigation={WIKI_NAVIGATION}
          onLore={() => openClipping(0)}
        />
      ),
    }
  }

  const modalView = modal ? renderModalContent() : null

  return (
    <div className="space-y-5">
      {/* 8-bit title bar: title, subtitle and one tidy row of buttons below them */}
      <header>
        <GlitchingTitle text={TITLE} className="font-pixel text-lg leading-snug text-spotlight sm:text-2xl" />
        <p className="mt-2 font-display text-2xl leading-none text-stone-200 sm:text-3xl">{SUBTITLE}</p>
        {/* Seven stars, like the title screen of the game (opens "Night records") */}
        <StarRow />
        {/* One column at 360px, two columns on wider phones, one row from sm up */}
        <div className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap">
          <Link to="/animatronics" className={BUTTON_PIXEL_PRIMARY}>
            Meet the Animatronics
          </Link>
          <button type="button" onClick={() => openClipping(0)} className={BUTTON_PIXEL_SECONDARY}>
            Uncover the Lore
          </button>
          <Link to="/timeline" className={BUTTON_PIXEL_SECONDARY}>
            Explore the Timeline
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Brief introduction, readable without any click ("Read all" shows both pages) */}
        {/* lg:pt-2: the dialog's pixel frame draws 8px outside its box, so this lines its top up with the scene */}
        <section aria-label="Introduction" className="lg:order-last lg:pt-2">
          <PixelDialog pages={INTRO_BODY} speaker="WELCOME" msPerChar={14} textClassName="text-lg sm:text-xl" />
        </section>

        <OfficeScene
          cast={cast}
          onOpenCharacter={(name) => setModal({ type: 'character', name })}
          onOpenClipping={openClipping}
          onOpenHelpWanted={() => setModal({ type: 'classifieds' })}
          onOpenContract={() => setModal({ type: 'contract' })}
          onOpenPhone={openPhone}
          onOpenMonitor={openMonitor}
          onOpenHandbook={() => setModal({ type: 'handbook' })}
          doorsHintKey={doorsHintKey}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {castRequest.loading || quotesRequest.loading ? 'Loading the animatronics and the phone messages…' : ''}
      </p>
      {castRequest.loading && (
        <p aria-hidden="true" className="font-display text-lg leading-none text-stone-400">
          Connecting to the cameras…
        </p>
      )}
      {failedRequests.length > 0 && (
        <ErrorMessage
          title="Some cameras are offline"
          message="The animatronics, phone messages or archive numbers could not be loaded. The office still works."
          onRetry={retryFailed}
        />
      )}

      <ul aria-label="Things to try" className="flex flex-wrap gap-2">
        {hints.map((hint) => (
          <li key={hint.label}>
            <button type="button" onClick={hint.onClick} disabled={hint.disabled} className={BUTTON_PIXEL_SECONDARY}>
              {hint.label}
            </button>
          </li>
        ))}
      </ul>

      {/* Navigation links to the main sections, as camera buttons */}
      <nav aria-label="Main sections">
        <ul className="flex flex-wrap gap-4">
          {CAMERAS.filter((camera) => camera.path !== '/').map((camera) => (
            <li key={camera.id}>
              <CameraButton
                to={camera.path}
                id={camera.id}
                label={camera.label}
                badge={camera.path === '/favorites' ? favoritesCount : 0}
                showCaption
              />
            </li>
          ))}
        </ul>
      </nav>

      <Modal
        open={modal !== null}
        onClose={closeModal}
        title={modalView?.title ?? ''}
        size={modalView?.size}
        contentKey={modal ? `${modal.type}-${modal.index ?? modal.name ?? ''}` : ''}
      >
        {modalView?.content}
      </Modal>
    </div>
  )
}

export default HomePage
