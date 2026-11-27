// TEMPORARY: imports used only by the API diagnostics box below.
import { getAllCharacters, getArchiveStats, getImageUrls, getRandomQuote } from './services/api.js'
import { pickMainCast } from './utils/mainCast.js'
import { formatYear } from './utils/normalize.js'
import { useFetch } from './hooks/useFetch.js'
import { useDebouncedUrlSearch } from './hooks/useUrlState.js'
import { useFavorites } from './context/FavoritesContext.jsx'

// Temporary root component used only to check that the theme works
// (fonts, colors, flicker animation, scanlines). Routes will be added later.
function App() {
  return (
    <main className="checkered-floor relative flex min-h-screen flex-col items-center justify-center gap-4 overflow-hidden px-4 py-12 text-center">
      {/* CRT scanline overlay; pointer-events-none so it never blocks clicks */}
      <div className="scanlines pointer-events-none absolute inset-0" aria-hidden="true" />

      <h1 className="animate-flicker font-display text-6xl text-spotlight sm:text-8xl">
        Fazbear Archive
      </h1>

      <p className="flex animate-fade-in items-center gap-2 font-display text-2xl text-monitor">
        {/* Blinking REC dot, purely decorative */}
        <span className="inline-block size-3 animate-blink rounded-full bg-alarm" aria-hidden="true" />
        Night shift starting…
      </p>

      <ApiDiagnostics />
    </main>
  )
}

/* ------------------------------------------------------------------ */
/* TEMPORARY: API diagnostics box. Delete once the real pages exist.  */
/* ------------------------------------------------------------------ */
function ApiDiagnostics() {
  // One useFetch per call: each row has its own loading/error/retry.
  const stats = useFetch((signal) => getArchiveStats({ signal }), [])
  const characters = useFetch((signal) => getAllCharacters({ signal }), [])
  const quote = useFetch((signal) => getRandomQuote({ signal }), [])

  const { toggleFavorite, isFavorite, count } = useFavorites()
  const [searchInput, setSearchInput, committedQuery] = useDebouncedUrlSearch('q', 400)

  return (
    <section className="relative mt-6 w-full max-w-xl space-y-4 rounded-lg border border-stage-600 bg-stage-900/90 p-5 text-left text-sm">
      <h2 className="font-display text-2xl text-monitor">API diagnostics (temporary)</h2>

      <DiagnosticRow label="getArchiveStats" request={stats}>
        {(data) =>
          `Characters: ${data.characters} · Locations: ${data.locations} · Books: ${data.books} · Quotes: ${data.quotes}`
        }
      </DiagnosticRow>

      <DiagnosticRow label="getAllCharacters + pickMainCast" request={characters}>
        {(list) => {
          const mainCast = pickMainCast(list)
          const freddy = list.find((c) => c.name === 'Freddy Fazbear') ?? list[0]
          const unconfirmed = list.find((c) => c.year === 'Unconfirmed')
          const favorite = freddy ? isFavorite('animatronic', freddy.id) : false
          return (
            <>
              Main Cast found: <strong className="text-spotlight">{mainCast.length}</strong>
              <br />
              First 8: {mainCast.slice(0, 8).map((c) => c.name).join(', ')}
              <br />
              Years via formatYear: {freddy?.name} = {formatYear(freddy?.year)} · {unconfirmed?.name} ={' '}
              {formatYear(unconfirmed?.year)}
              {freddy && (
                <div className="mt-2 flex items-center gap-4">
                  <img src={getImageUrls(freddy.img)[0]} alt={freddy.name} className="h-32 w-auto" />
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() =>
                        toggleFavorite({
                          kind: 'animatronic',
                          id: freddy.id,
                          name: freddy.name,
                          subtitle: freddy.type,
                          img: freddy.img,
                        })
                      }
                      aria-pressed={favorite}
                      className="rounded border border-spotlight px-3 py-1 text-spotlight hover:bg-spotlight/10 focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none"
                    >
                      {favorite ? '★ Favorite' : '☆ Favorite'}
                    </button>
                    <p className="text-stone-400">Total favorites: {count}</p>
                  </div>
                </div>
              )}
            </>
          )
        }}
      </DiagnosticRow>

      <DiagnosticRow label="getRandomQuote" request={quote}>
        {(data) => (
          <span className="italic text-stone-300">
            “{data.quote}” — {data.said}
          </span>
        )}
      </DiagnosticRow>

      <div>
        <p className="font-display text-lg text-monitor">useDebouncedUrlSearch</p>
        <label htmlFor="diag-search" className="sr-only">
          Search test
        </label>
        <input
          id="diag-search"
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Type to test the URL…"
          className="w-full rounded border border-stage-600 bg-stage-800 px-3 py-2 text-stone-200 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
        />
        <p className="mt-1 text-stone-400">
          committedQuery: <code className="text-spotlight">"{committedQuery}"</code>
        </p>
      </div>
    </section>
  )
}

// TEMPORARY: one line of the diagnostics box, driven by a useFetch result.
function DiagnosticRow({ label, request, children }) {
  const { data, loading, error, retry } = request
  const status = loading ? 'LOADING' : error ? 'FAIL' : 'OK'
  const color = loading ? 'text-stone-400' : error ? 'text-alarm' : 'text-monitor'

  return (
    <div>
      <p className={`font-display text-lg ${color}`}>
        {status} · {label}
      </p>
      {loading && <p className="text-stone-400">Loading…</p>}
      {error && (
        <p className="flex items-center gap-3 text-alarm">
          {error.message}
          <button
            type="button"
            onClick={retry}
            className="rounded border border-alarm px-2 py-0.5 hover:bg-alarm/10 focus-visible:ring-2 focus-visible:ring-alarm focus-visible:outline-none"
          >
            Retry
          </button>
        </p>
      )}
      {!loading && !error && <div>{children(data)}</div>}
    </div>
  )
}

export default App
