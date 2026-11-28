// /timeline: the Main Cast grouped by year, oldest first, as a vertical line
// of "security tapes". Game and type filters live in the URL (?game=&type=).
//
// A note from me: the story of FNaF is never told in order. You piece it
// together from newspaper clippings, phone calls and 8-bit minigames spread
// over many games. I wanted one place where the characters stand in time
// order, so the archive is shown like a stack of old security tapes: one tape
// per year, from the oldest recording to the newest, and the tapes nobody
// could date at the end.
import { useMemo } from 'react'
import { getAllCharacters } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import { buildFilterOptions, buildGameOptions, filterCharacters, findOptionValue } from '../utils/characterFilters.js'
import { groupByYear, UNDATED_KEY } from '../utils/timeline.js'
import { YEAR_CAPTIONS } from '../content/timelineContent.js'
import { useFetch } from '../hooks/useFetch.js'
import { useUrlParam } from '../hooks/useUrlState.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useInView } from '../hooks/useInView.js'
import PageHeader from '../components/common/PageHeader.jsx'
import FilterBar from '../components/common/FilterBar.jsx'
import SelectFilter from '../components/common/SelectFilter.jsx'
import ActiveFilters from '../components/common/ActiveFilters.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import LoadingGrid from '../components/common/LoadingGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { BUTTON_SPOTLIGHT } from '../components/common/buttonStyles.js'
import CardGrid from '../components/cards/CardGrid.jsx'
import CharacterCard from '../components/cards/CharacterCard.jsx'

/** "TAPE 1983" label, styled like the paper label on a VHS cassette. */
function TapeLabel({ group }) {
  const undated = group.key === UNDATED_KEY
  return (
    <span className="inline-flex items-stretch border-2 border-stage-600 bg-stage-950 p-1 shadow-[0_0_18px_rgb(91_240_138/0.15)]">
      {/* The two tape reels */}
      <span aria-hidden="true" className="flex items-center gap-1 px-2">
        <span className="size-3 rounded-full border-2 border-stone-500" />
        <span className="size-3 rounded-full border-2 border-stone-500" />
      </span>
      <span className="flex items-center gap-2 bg-stone-200 px-3 py-1 font-display text-2xl leading-none text-stage-950">
        <span aria-hidden="true" className="h-5 w-1 bg-alarm" />
        {undated ? 'UNDATED RECORDS' : `TAPE ${group.label}`}
      </span>
    </span>
  )
}

/**
 * One year on the line: the dot on the line, the tape label, the count, an
 * optional caption and the character cards. Fades in when scrolled into view
 * (motion-safe only: with reduced motion it is simply always visible).
 *
 * @param {{ group: ReturnType<typeof groupByYear>[number], side: 'left' | 'right' }} props
 */
function YearNode({ group, side }) {
  const [ref, inView] = useInView()
  const caption = group.year !== null ? YEAR_CAPTIONS[group.year] : null
  const count = group.characters.length

  return (
    <li
      ref={ref}
      // Mobile: everything right of the line. Desktop: alternate left/right of the center line.
      className={`relative pl-10 lg:w-1/2 ${side === 'left' ? 'lg:pr-10 lg:pl-0' : 'lg:ml-auto lg:pl-10'} ${
        inView ? 'motion-safe:animate-fade-in' : 'motion-safe:opacity-0'
      }`}
    >
      {/* Dot on the line */}
      <span
        aria-hidden="true"
        className={`absolute top-3 left-[9px] size-3.5 rounded-full border-2 border-stage-950 bg-monitor shadow-[0_0_10px_rgb(91_240_138/0.9)] ${
          side === 'left' ? 'lg:right-[-7px] lg:left-auto' : 'lg:left-[-7px]'
        }`}
      />

      <section aria-labelledby={`tape-${group.key}`}>
        <h2 id={`tape-${group.key}`} className={`flex flex-wrap items-center gap-3 ${side === 'left' ? 'lg:justify-end' : ''}`}>
          <TapeLabel group={group} />{' '}
          <span className="font-display text-xl leading-none text-stone-400">
            {count} {count === 1 ? 'animatronic' : 'animatronics'}
          </span>
        </h2>
        {caption && (
          <p className={`mt-2 font-display text-xl leading-snug text-monitor ${side === 'left' ? 'lg:text-right' : ''}`}>{caption}</p>
        )}
        <div className="mt-4">
          <CardGrid columns="timeline">
            {group.characters.map((character) => (
              <CharacterCard key={character.id} character={character} />
            ))}
          </CardGrid>
        </div>
      </section>
    </li>
  )
}

function TimelinePage() {
  useDocumentTitle('Timeline')

  const { data, loading, error, retry } = useFetch((signal) => getAllCharacters({ signal }), [])
  const mainCast = useMemo(() => pickMainCast(data ?? []), [data])

  // URL state: ?game=&type= (unknown values are ignored, like on the list page)
  const [gameParam, setGame] = useUrlParam('game')
  const [typeParam, setType] = useUrlParam('type')
  const gameOptions = useMemo(() => buildGameOptions(mainCast), [mainCast])
  const typeOptions = useMemo(() => buildFilterOptions(mainCast, 'type'), [mainCast])
  const game = findOptionValue(gameOptions, gameParam)
  const type = findOptionValue(typeOptions, typeParam)

  // Filter first, then group the result by year.
  const filtered = useMemo(() => filterCharacters(mainCast, { game, type }), [mainCast, game, type])
  const groups = useMemo(() => groupByYear(filtered), [filtered])
  const tapeCount = groups.length

  function clearFilters() {
    setGame('')
    setType('')
  }

  return (
    <>
      <PageHeader title="Timeline" description="From Fredbear's Family Diner (1983) to the Mega Pizzaplex" />

      <FilterBar
        summary={
          data
            ? `Showing ${filtered.length} ${filtered.length === 1 ? 'animatronic' : 'animatronics'} on ${tapeCount} ${tapeCount === 1 ? 'tape' : 'tapes'}`
            : null
        }
      >
        <SelectFilter label="Game" value={game} onChange={setGame} options={gameOptions} allLabel="All games" />
        <SelectFilter label="Type" value={type} onChange={setType} options={typeOptions} allLabel="All types" />
      </FilterBar>

      <ActiveFilters
        filters={[
          { key: 'game', label: 'Game', value: game, onRemove: () => setGame('') },
          { key: 'type', label: 'Type', value: type, onRemove: () => setType('') },
        ]}
        onClearAll={clearFilters}
      />

      <div className="mt-8">
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={retry}
          isEmpty={groups.length === 0}
          loadingFallback={<LoadingGrid count={8} />}
          emptyFallback={
            <EmptyState title="No tapes" message="No animatronic matches these filters.">
              <button type="button" onClick={clearFilters} className={BUTTON_SPOTLIGHT}>
                Clear filters
              </button>
            </EmptyState>
          }
        >
          <div className="relative">
            {/* The glowing monitor-green line: left on phones, centered on desktop */}
            <span
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-[15px] w-0.5 bg-monitor/70 shadow-[0_0_12px_rgb(91_240_138/0.7)] lg:left-1/2 lg:-translate-x-1/2"
            />
            <ol aria-label="Timeline by year" className="space-y-12">
              {groups.map((group, index) => (
                <YearNode key={group.key} group={group} side={index % 2 === 0 ? 'left' : 'right'} />
              ))}
            </ol>
          </div>
        </AsyncContent>
      </div>
    </>
  )
}

export default TimelinePage
