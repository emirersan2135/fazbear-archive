// /locations: every location as a security camera feed, with search, a game
// filter, two views ("Monitor wall" grouped by game, or a flat "Grid") and
// "Load more". Search, filter and view live in the URL.
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllLocations } from '../services/api.js'
import {
  buildGameOptions,
  buildLocationCameraIds,
  filterLocations,
  groupLocationsByGame,
} from '../utils/locationCameras.js'
import { findOptionValue } from '../utils/characterFilters.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDebouncedUrlSearch, useUrlParam } from '../hooks/useUrlState.js'
import { useLocalPagination } from '../hooks/useLocalPagination.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import PageHeader from '../components/common/PageHeader.jsx'
import FilterBar from '../components/common/FilterBar.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import SelectFilter from '../components/common/SelectFilter.jsx'
import SegmentedControl from '../components/common/SegmentedControl.jsx'
import ActiveFilters from '../components/common/ActiveFilters.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import LoadingGrid from '../components/common/LoadingGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadMoreButton from '../components/common/LoadMoreButton.jsx'
import SectionHeading from '../components/common/SectionHeading.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import LocationCard from '../components/cards/LocationCard.jsx'

const PAGE_SIZE = 9

const VIEW_OPTIONS = [
  { value: 'wall', label: 'Monitor wall' },
  { value: 'grid', label: 'Grid' },
]

const ACTION_BUTTON_CLASS =
  'min-h-11 rounded border-2 border-spotlight px-4 font-display text-xl text-spotlight hover:bg-spotlight hover:text-stage-950 focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40'

function LocationsPage() {
  useDocumentTitle('Locations')
  const navigate = useNavigate()

  const { data, loading, error, retry } = useFetch((signal) => getAllLocations({ signal }), [])
  const locations = useMemo(() => data ?? [], [data])

  // Camera ids are built from ALL locations, so "CAM 2B" is the same everywhere.
  const cameraIds = useMemo(() => buildLocationCameraIds(locations), [locations])
  const gameOptions = useMemo(() => buildGameOptions(locations), [locations])

  // URL state: ?q=&game=&view=
  const [searchInput, setSearchInput, query] = useDebouncedUrlSearch('q')
  const [gameParam, setGame] = useUrlParam('game')
  const [viewParam, setView] = useUrlParam('view', 'wall')
  const game = findOptionValue(gameOptions, gameParam)
  const view = viewParam === 'grid' ? 'grid' : 'wall'
  const gameLabel = gameOptions.find((option) => option.value === game)?.label ?? ''

  const results = useMemo(() => filterLocations(locations, { query, game }), [locations, query, game])
  const pagination = useLocalPagination(results, PAGE_SIZE, [query, game, view].join('|'))

  // Monitor wall: paginate the flat list first, THEN group what is visible,
  // so "Load more" simply adds more screens to the groups.
  const visibleGroups = useMemo(() => groupLocationsByGame(pagination.visibleItems), [pagination.visibleItems])

  function clearFilters() {
    setSearchInput('')
    setGame('')
  }

  function openRandom() {
    if (locations.length === 0) return
    navigate(`/locations/${locations[Math.floor(Math.random() * locations.length)].id}`)
  }

  const renderCard = (location) => (
    <LocationCard key={location.id} location={location} cameraId={cameraIds.get(location.id)} />
  )

  return (
    <>
      <PageHeader
        title="Locations"
        description="Every pizzeria, attraction and plex across the series, seen through the security cameras."
      >
        <button type="button" onClick={openRandom} disabled={locations.length === 0} className={ACTION_BUTTON_CLASS}>
          Random camera
        </button>
      </PageHeader>

      <FilterBar
        summary={data ? `Showing ${pagination.shownCount} of ${results.length} locations` : null}
        search={
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            label="Search locations"
            placeholder="Search by name or game…"
          />
        }
      >
        <div className="col-span-2">
          <SelectFilter label="Game" value={game} onChange={setGame} options={gameOptions} allLabel="All games" />
        </div>
        <div className="col-span-2 lg:col-span-1">
          <SegmentedControl label="View" value={view} onChange={setView} options={VIEW_OPTIONS} />
        </div>
      </FilterBar>

      <ActiveFilters
        filters={[
          { key: 'q', label: 'Search', value: query, onRemove: () => setSearchInput('') },
          { key: 'game', label: 'Game', value: gameLabel, onRemove: () => setGame('') },
        ]}
        onClearAll={clearFilters}
      />

      <div className="mt-6">
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={retry}
          isEmpty={results.length === 0}
          loadingFallback={<LoadingGrid count={PAGE_SIZE} aspect="video" />}
          emptyFallback={
            <EmptyState title="No signal" message="No camera matches these filters.">
              <button type="button" onClick={clearFilters} className={ACTION_BUTTON_CLASS}>
                Clear filters
              </button>
            </EmptyState>
          }
        >
          {view === 'wall' ? (
            <div className="space-y-8">
              {visibleGroups.map((group) => (
                <section key={group.key} aria-label={group.game}>
                  <SectionHeading title={group.game} />
                  <CardGrid columns="wall">{group.locations.map(renderCard)}</CardGrid>
                </section>
              ))}
            </div>
          ) : (
            <CardGrid columns="feed">{pagination.visibleItems.map(renderCard)}</CardGrid>
          )}
          <LoadMoreButton
            onClick={pagination.showMore}
            shownCount={pagination.shownCount}
            totalCount={pagination.totalCount}
            hasMore={pagination.hasMore}
          />
        </AsyncContent>
      </div>
    </>
  )
}

export default LocationsPage
