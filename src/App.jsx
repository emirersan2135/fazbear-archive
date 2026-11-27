// Temporary root component used only to check that the theme works
// (fonts, colors, flicker animation, scanlines). Routes will be added later.
function App() {
  return (
    <main className="checkered-floor relative flex min-h-screen flex-col items-center justify-center gap-4 overflow-hidden px-4 text-center">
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
    </main>
  )
}

export default App
