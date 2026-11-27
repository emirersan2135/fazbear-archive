// /favorites: "Your office". Everything you saved, grouped by kind. Reads only
// the FavoritesContext (localStorage), so it makes no API request and works offline.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useUrlParam } from '../hooks/useUrlState.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import PageHeader from '../components/common/PageHeader.jsx'
import SegmentedControl from '../components/common/SegmentedControl.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { BUTTON_ALARM, BUTTON_QUIET, BUTTON_SPOTLIGHT } from '../components/common/buttonStyles.js'
import CardGrid from '../components/cards/CardGrid.jsx'
import FavoriteCard from '../components/cards/FavoriteCard.jsx'

// One section per kind, in this order.
const SECTIONS = [
  { kind: 'animatronic', title: 'Animatronics', columns: 'default', emptyTo: '/animatronics' },
  { kind: 'location', title: 'Locations', columns: 'feed', emptyTo: '/locations' },
  { kind: 'book', title: 'Books', columns: 'default', emptyTo: '/books' },
]

const KIND_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'animatronic', label: 'Animatronics' },
  { value: 'location', label: 'Locations' },
  { value: 'book', label: 'Books' },
]

function FavoritesPage() {
  useDocumentTitle('Favorites')
  const { favorites, count, clearFavorites } = useFavorites()
  const [kindParam, setKind] = useUrlParam('kind', 'all')
  const kind = KIND_OPTIONS.some((option) => option.value === kindParam) ? kindParam : 'all'
  // Inline "Are you sure?" instead of window.confirm.
  const [confirming, setConfirming] = useState(false)

  const visibleSections = SECTIONS.filter((section) => kind === 'all' || section.kind === kind)

  return (
    <>
      <PageHeader title="Favorites" description="The animatronics, cameras and books you keep an eye on.">
        {count > 0 &&
          (confirming ? (
            <div role="group" aria-label="Confirm clearing favorites" className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg text-stone-300">Are you sure?</span>
              <button
                type="button"
                onClick={() => {
                  clearFavorites()
                  setConfirming(false)
                }}
                className={BUTTON_ALARM}
              >
                Yes, clear
              </button>
              <button type="button" onClick={() => setConfirming(false)} className={BUTTON_QUIET}>
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className={BUTTON_QUIET}>
              Clear all favorites
            </button>
          ))}
      </PageHeader>

      {count === 0 ? (
        <EmptyState title="Your office is empty." message="Tap the star on any card to keep an eye on it here.">
          <Link to="/animatronics" className={BUTTON_SPOTLIGHT}>
            Animatronics
          </Link>
          <Link to="/locations" className={BUTTON_SPOTLIGHT}>
            Locations
          </Link>
          <Link to="/books" className={BUTTON_SPOTLIGHT}>
            Books
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="max-w-md">
            <SegmentedControl label="Show" value={kind} onChange={setKind} options={KIND_OPTIONS} />
          </div>

          <div className="mt-8 space-y-12">
            {visibleSections.map((section) => {
              const items = favorites.filter((item) => item.kind === section.kind)
              return (
                <section key={section.kind} aria-label={section.title}>
                  <SectionHeading title={section.title}>
                    <span className="shrink-0 font-display text-lg leading-none text-stone-400">{items.length}</span>
                  </SectionHeading>
                  {items.length > 0 ? (
                    <CardGrid columns={section.columns}>
                      {items.map((item) => (
                        <FavoriteCard key={`${item.kind}-${item.id}`} item={item} />
                      ))}
                    </CardGrid>
                  ) : (
                    <p className="text-stone-400">
                      Nothing saved here yet.{' '}
                      <Link
                        to={section.emptyTo}
                        className="rounded text-monitor underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
                      >
                        Browse {section.title.toLowerCase()}
                      </Link>
                    </p>
                  )}
                </section>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}

export default FavoritesPage
