// Wiki-style "Series at a glance" box: static facts, live numbers from the
// API and the list of games derived from the locations.
import { Link } from 'react-router-dom'

/**
 * One live number. Skeleton while loading, hidden when it failed.
 *
 * @param {{ label: string, request: { value?: number, loading: boolean, error?: Error | null } }} props
 */
function LiveCount({ label, request }) {
  if (request.error) return null
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-stage-700 py-1.5">
      <dt className="text-stone-400">{label}</dt>
      <dd className="font-display text-2xl leading-none text-monitor">
        {request.loading ? (
          <span className="inline-block h-5 w-10 rounded bg-stage-700 align-middle motion-safe:animate-pulse" />
        ) : (
          request.value
        )}
      </dd>
    </div>
  )
}

/**
 * @param {{
 *   facts: Array<{ label: string, value: string }>,
 *   counts: Array<{ label: string, request: object }>,
 *   games: Array<{ key: string, game: string }>,   // from groupLocationsByGame
 *   gamesLoading: boolean,
 * }} props
 */
function SeriesInfobox({ facts, counts, games, gamesLoading }) {
  return (
    <aside aria-labelledby="infobox-title" className="border-2 border-stage-600 bg-stage-900">
      <h2
        id="infobox-title"
        className="border-b-2 border-stage-600 bg-stage-800 px-4 py-2 font-display text-2xl leading-none text-spotlight"
      >
        Series at a glance
      </h2>

      <div className="grid gap-6 p-4 md:grid-cols-3">
        <dl className="space-y-2 text-sm">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="font-display text-base leading-none text-stone-400">{fact.label}</dt>
              <dd className="text-stone-100">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className="mb-1 font-display text-lg leading-none text-stone-300">In the archive</h3>
          <dl className="text-sm">
            {counts.map((count) => (
              <LiveCount key={count.label} label={count.label} request={count.request} />
            ))}
          </dl>
        </div>

        <div>
          <h3 className="mb-2 font-display text-lg leading-none text-stone-300">Games in the archive</h3>
          {gamesLoading ? (
            <div className="space-y-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((line) => (
                <div key={line} className="h-4 w-4/5 rounded bg-stage-700 motion-safe:animate-pulse" />
              ))}
            </div>
          ) : (
            <ul className="space-y-1 text-sm">
              {games.map((game) => (
                <li key={game.key}>
                  <Link
                    to={`/locations?game=${encodeURIComponent(game.key)}`}
                    className="rounded text-stone-200 underline-offset-2 hover:text-monitor hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
                  >
                    {game.game}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  )
}

export default SeriesInfobox
