// /animatronics: the Main Cast with search, filters, sort and "Load more".
// Search, filters and sort live in the URL, so a refresh or a shared link
// shows exactly the same list.
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllCharacters } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import {
  SORT_OPTIONS,
  buildFilterOptions,
  buildGameOptions,
  filterCharacters,
  findOptionValue,
  hasRecordedMessages,
  sortCharacters,
} from '../utils/characterFilters.js'
import { useQuoteSpeakers } from '../hooks/useQuoteSpeakers.js'
import CassetteBadge from '../components/common/CassetteBadge.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useDebouncedUrlSearch, useUrlParam } from '../hooks/useUrlState.js'
import { useLocalPagination } from '../hooks/useLocalPagination.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import PageHeader from '../components/common/PageHeader.jsx'
import FilterBar from '../components/common/FilterBar.jsx'
import SearchBar from '../components/common/SearchBar.jsx'
import SelectFilter from '../components/common/SelectFilter.jsx'
import ActiveFilters from '../components/common/ActiveFilters.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import LoadingGrid from '../components/common/LoadingGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoadMoreButton from '../components/common/LoadMoreButton.jsx'
import CardGrid from '../components/cards/CardGrid.jsx'
import CharacterCard from '../components/cards/CharacterCard.jsx'

const PAGE_SIZE = 12

const ACTION_BUTTON_CLASS =
  'min-h-11 rounded border-2 border-spotlight px-4 font-display text-xl text-spotlight hover:bg-spotlight hover:text-stage-950 focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40'

function CharactersPage() {
  useDocumentTitle('Animatronics')
  const navigate = useNavigate()

  // 1) Data: all characters (cached), reduced to the Main Cast.
  const { data, loading, error, retry } = useFetch((signal) => getAllCharacters({ signal }), [])
  const mainCast = useMemo(() => pickMainCast(data ?? []), [data])

  // Who has quotes (cassette badge + filter). null = loading or failed:
  // then there are no badges and the toggle is hidden. Never an error here.
  const speakers = useQuoteSpeakers()

  // 2) URL state: ?q=&game=&type=&animal=&sort=&messages=1
  const [searchInput, setSearchInput, query] = useDebouncedUrlSearch('q')
  const [gameParam, setGame] = useUrlParam('game')
  const [typeParam, setType] = useUrlParam('type')
  const [animalParam, setAnimal] = useUrlParam('animal')
  const [sortParam, setSort] = useUrlParam('sort', 'game')
  const [messagesParam, setMessages] = useUrlParam('messages')
  // Only active when the quotes are available.
  const messagesOnly = messagesParam === '1' && speakers !== null

  // 3) Filter options, built from the whole Main Cast (never from the filtered
  //    list), so every option on its own always has results.
  const gameOptions = useMemo(() => buildGameOptions(mainCast), [mainCast])
  const typeOptions = useMemo(() => buildFilterOptions(mainCast, 'type'), [mainCast])
  const animalOptions = useMemo(() => buildFilterOptions(mainCast, 'animal'), [mainCast])

  // URL values are matched to real options ignoring case (?type=toy -> "Toy").
  // Unknown values (?type=xyz) are ignored instead of giving an empty list.
  const game = findOptionValue(gameOptions, gameParam)
  const type = findOptionValue(typeOptions, typeParam)
  const animal = findOptionValue(animalOptions, animalParam)
  const sort = findOptionValue(SORT_OPTIONS, sortParam) || 'game'

  // 4) Filter first, then sort the (smaller) result, then paginate it.
  const results = useMemo(
    () => sortCharacters(filterCharacters(mainCast, { query, type, animal, game, messagesOnly, speakers }), sort),
    [mainCast, query, type, animal, game, messagesOnly, speakers, sort],
  )
  // Any change of a filter or the sort starts again at the first page.
  const pagination = useLocalPagination(
    results,
    PAGE_SIZE,
    [query, game, type, animal, messagesOnly, sort].join('|'),
  )

  function clearFilters() {
    setSearchInput('')
    setGame('')
    setType('')
    setAnimal('')
    setMessages('')
  }

  function openRandom() {
    if (mainCast.length === 0) return
    const random = mainCast[Math.floor(Math.random() * mainCast.length)]
    navigate(`/animatronics/${random.id}`)
  }

  return (
    <>
      <PageHeader
        title="Animatronics"
        description="The 53 most iconic characters of the series, from the original four to Security Breach."
      >
        <button type="button" onClick={openRandom} disabled={mainCast.length === 0} className={ACTION_BUTTON_CLASS}>
          Random animatronic
        </button>
      </PageHeader>

      <FilterBar
        summary={data ? `Showing ${pagination.shownCount} of ${results.length} animatronics` : null}
        search={
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            label="Search animatronics"
            placeholder="Search by name, type or animal…"
          />
        }
      >
        <SelectFilter label="Game" value={game} onChange={setGame} options={gameOptions} allLabel="All games" />
        <SelectFilter label="Type" value={type} onChange={setType} options={typeOptions} allLabel="All types" />
        <SelectFilter label="Animal" value={animal} onChange={setAnimal} options={animalOptions} allLabel="All animals" />
        <SortSelect value={sort} onChange={setSort} />
        {speakers !== null && (
          <MessagesToggle pressed={messagesOnly} onChange={(on) => setMessages(on ? '1' : '')} />
        )}
      </FilterBar>

      <ActiveFilters
        filters={[
          { key: 'q', label: 'Search', value: query, onRemove: () => setSearchInput('') },
          { key: 'game', label: 'Game', value: game, onRemove: () => setGame('') },
          { key: 'type', label: 'Type', value: type, onRemove: () => setType('') },
          { key: 'animal', label: 'Animal', value: animal, onRemove: () => setAnimal('') },
          {
            key: 'messages',
            label: 'Messages',
            value: messagesOnly ? 'Has recorded messages' : '',
            onRemove: () => setMessages(''),
          },
        ]}
        onClearAll={clearFilters}
      />

      <div className="mt-6">
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={retry}
          isEmpty={results.length === 0}
          loadingFallback={<LoadingGrid count={PAGE_SIZE} />}
          emptyFallback={
            <EmptyState title="No signal" message="No animatronic matches these filters.">
              <button type="button" onClick={clearFilters} className={ACTION_BUTTON_CLASS}>
                Clear filters
              </button>
            </EmptyState>
          }
        >
          <CardGrid>
            {pagination.visibleItems.map((character) => (
              <CharacterCard
                key={character.id}
                character={character}
                hasMessages={hasRecordedMessages(character, speakers)}
              />
            ))}
          </CardGrid>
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

/**
 * On/off filter button "Has recorded messages" (aria-pressed toggle).
 */
function MessagesToggle({ pressed, onChange }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      // Full grid row on phones (the text is long), one cell from lg up.
      className={`col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded border-2 px-3 font-display text-lg leading-none focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none lg:col-span-1 ${
        pressed ? 'border-spotlight bg-spotlight/15 text-spotlight' : 'border-stone-500 text-stone-300 hover:border-stone-300'
      }`}
    >
      <CassetteBadge decorative />
      Has recorded messages
    </button>
  )
}

/**
 * Sort dropdown. Reuses SelectFilter, but "Game order" is the default, so the
 * "All" option is replaced by the three sort options.
 */
function SortSelect({ value, onChange }) {
  // The "" option of SelectFilter is labeled "Game order"; the "game" value
  // itself is left out to avoid two identical entries.
  return (
    <SelectFilter
      label="Sort"
      value={value === 'game' ? '' : value}
      onChange={(next) => onChange(next || 'game')}
      options={SORT_OPTIONS.filter((option) => option.value !== 'game')}
      allLabel="Game order"
    />
  )
}

export default CharactersPage
