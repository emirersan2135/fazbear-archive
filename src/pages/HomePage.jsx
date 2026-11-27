// / (home): the entrance to the archive. A short introduction to the FNaF
// universe, the lore, and links to every main section. The page fetches the
// data (all cached) and passes it to the section components in components/home.
import { useMemo } from 'react'
import { getAllBooks, getAllCharacters, getAllLocations, getAllQuotes } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import { groupLocationsByGame } from '../utils/locationCameras.js'
import { getCameraForPath } from '../utils/cameras.js'
import { getAnimatronicOfTheNight } from '../utils/animatronicOfTheNight.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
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
import HomeHero from '../components/home/HomeHero.jsx'
import IntroMonitor from '../components/home/IntroMonitor.jsx'
import SeriesInfobox from '../components/home/SeriesInfobox.jsx'
import LoreClippings from '../components/home/LoreClippings.jsx'
import WikiNavigation from '../components/home/WikiNavigation.jsx'
import PhoneCall from '../components/home/PhoneCall.jsx'
import SectionMonitors from '../components/home/SectionMonitors.jsx'
import AnimatronicOfTheNight from '../components/home/AnimatronicOfTheNight.jsx'
import HelpWantedAd from '../components/home/HelpWantedAd.jsx'

// "Five Nights at Freddy's Wiki: Survive the Night, Uncover the Truth" -> two lines.
const [HERO_TITLE, HERO_SUBTITLE] = INTRO_HEADING.split(':').map((part) => part.trim())

const findByName = (characters, name) => characters.find((character) => character.name === name)

/** { value, loading, error } for one live number in the infobox. */
const countOf = (request, list) => ({ value: list?.length, loading: request.loading, error: request.error })

function HomePage() {
  useDocumentTitle('Home')

  const castRequest = useFetch((signal) => getAllCharacters({ signal }).then(pickMainCast), [])
  const locationsRequest = useFetch((signal) => getAllLocations({ signal }), [])
  const booksRequest = useFetch((signal) => getAllBooks({ signal }), [])
  const quotesRequest = useFetch((signal) => getAllQuotes({ signal }), [])

  const mainCast = useMemo(() => castRequest.data ?? [], [castRequest.data])
  const band = {
    freddy: findByName(mainCast, 'Freddy Fazbear'),
    bonnie: findByName(mainCast, 'Bonnie'),
    chica: findByName(mainCast, 'Chica'),
    foxy: findByName(mainCast, 'Foxy'),
  }
  const originalFour = [band.freddy, band.bonnie, band.chica, band.foxy].filter(Boolean)

  // Games from the API locations, grouped by game number like the Locations page.
  const games = useMemo(() => groupLocationsByGame(locationsRequest.data ?? []), [locationsRequest.data])

  // Same character for the whole browser session.
  const nightCharacter = useMemo(() => getAnimatronicOfTheNight(mainCast), [mainCast])

  const counts = [
    { label: 'Main Cast animatronics', request: countOf(castRequest, castRequest.data) },
    { label: 'Locations', request: countOf(locationsRequest, locationsRequest.data) },
    { label: 'Books', request: countOf(booksRequest, booksRequest.data) },
    { label: 'Recorded messages', request: countOf(quotesRequest, quotesRequest.data) },
  ]

  const countText = (list, noun) => (list ? `${list.length} ${noun}` : undefined)
  const firstLocation = locationsRequest.data?.[0]
  const firstBook = booksRequest.data?.[0]
  const goldenFreddy = findByName(mainCast, 'Golden Freddy')

  const monitors = [
    {
      camera: getCameraForPath('/animatronics'),
      description: 'The 53 most iconic characters, from the original four to Security Breach.',
      image: band.freddy && { path: band.freddy.img, alt: band.freddy.displayName },
      count: countText(castRequest.data, 'animatronics'),
    },
    {
      camera: getCameraForPath('/locations'),
      description: 'Every pizzeria, attraction and plex, seen through the security cameras.',
      image: firstLocation && { path: firstLocation.img, alt: firstLocation.name, fit: 'cover' },
      count: countText(locationsRequest.data, 'locations'),
    },
    {
      camera: getCameraForPath('/books'),
      description: 'Novels, anthologies, graphic novels and guide books.',
      image: firstBook && { path: firstBook.img, alt: `Cover of ${firstBook.title}` },
      count: countText(booksRequest.data, 'books'),
    },
    {
      camera: getCameraForPath('/minigame'),
      description: "Who's in the dark? Guess the animatronic from its silhouette.",
      image: goldenFreddy && { path: goldenFreddy.img, alt: 'A mystery silhouette', silhouette: true },
      count: countText(castRequest.data, 'silhouettes'),
    },
  ]

  return (
    <div className="space-y-14">
      <HomeHero title={HERO_TITLE} subtitle={HERO_SUBTITLE} band={band} />

      {/* Intro */}
      <section aria-label="Introduction" className="grid items-center gap-8 md:grid-cols-[3fr_2fr]">
        <div className="space-y-4 text-lg leading-relaxed text-stone-200">
          {INTRO_BODY.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
        <IntroMonitor characters={originalFour} />
      </section>

      <SeriesInfobox
        facts={SERIES_FACTS}
        counts={counts}
        games={games}
        gamesLoading={locationsRequest.loading}
      />

      <LoreClippings heading={LORE_HEADING} subheading={LORE_SUBHEADING} clippings={LORE_CLIPPINGS} />

      <WikiNavigation items={WIKI_NAVIGATION} />

      <PhoneCall quotesRequest={quotesRequest} />

      <SectionMonitors monitors={monitors} />

      <AnimatronicOfTheNight character={nightCharacter} loading={castRequest.loading} />

      <HelpWantedAd ad={HELP_WANTED} />
    </div>
  )
}

export default HomePage
