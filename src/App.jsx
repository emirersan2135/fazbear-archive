import { useEffect, useState } from 'react'
// TEMPORARY: imports used only by the API diagnostics box below.
import { getAllCharacters, getArchiveStats, getImageUrls, getRandomQuote } from './services/api.js'
import { pickMainCast } from './utils/mainCast.js'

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
  // null = still loading; otherwise the settled results of the three calls.
  const [results, setResults] = useState(null)

  useEffect(() => {
    // Cancels the requests if the component unmounts (also covers StrictMode's
    // double effect run in development).
    const controller = new AbortController()
    const { signal } = controller

    // allSettled: each call reports on its own, so one failing call does not
    // hide the others and we can see exactly which one failed.
    Promise.allSettled([
      getArchiveStats({ signal }),
      getAllCharacters({ signal }),
      getRandomQuote({ signal }),
    ]).then(([stats, characters, quote]) => {
      if (signal.aborted) return // the component is gone, nothing to update
      setResults({ stats, characters, quote })
    })

    return () => controller.abort()
  }, [])

  return (
    <section className="relative mt-6 w-full max-w-xl space-y-3 rounded-lg border border-stage-600 bg-stage-900/90 p-5 text-left text-sm">
      <h2 className="font-display text-2xl text-monitor">API diagnostics (temporary)</h2>

      {results === null ? (
        <p className="text-stone-400">Loading…</p>
      ) : (
        <>
          <DiagnosticRow label="getArchiveStats" result={results.stats}>
            {(stats) =>
              `Characters: ${stats.characters} · Locations: ${stats.locations} · Books: ${stats.books} · Quotes: ${stats.quotes}`
            }
          </DiagnosticRow>

          <DiagnosticRow label="getAllCharacters + pickMainCast" result={results.characters}>
            {(characters) => {
              const mainCast = pickMainCast(characters)
              const freddy = characters.find((c) => c.name === 'Freddy Fazbear') ?? characters[0]
              return (
                <>
                  Main Cast found: <strong className="text-spotlight">{mainCast.length}</strong>
                  <br />
                  First 8: {mainCast.slice(0, 8).map((c) => c.name).join(', ')}
                  {freddy && (
                    <img src={getImageUrls(freddy.img)[0]} alt={freddy.name} className="mt-2 h-32 w-auto" />
                  )}
                </>
              )
            }}
          </DiagnosticRow>

          <DiagnosticRow label="getRandomQuote" result={results.quote}>
            {(quote) => (
              <span className="italic text-stone-300">
                “{quote.quote}” — {quote.said}
              </span>
            )}
          </DiagnosticRow>
        </>
      )}
    </section>
  )
}

// TEMPORARY: one line of the diagnostics box. Shows the value via the render
// function on success, or the friendly error message on failure.
function DiagnosticRow({ label, result, children }) {
  const ok = result.status === 'fulfilled'
  return (
    <div>
      <p className={`font-display text-lg ${ok ? 'text-monitor' : 'text-alarm'}`}>
        {ok ? 'OK' : 'FAIL'} · {label}
      </p>
      <div className={ok ? '' : 'text-alarm'}>{ok ? children(result.value) : result.reason.message}</div>
    </div>
  )
}

export default App
