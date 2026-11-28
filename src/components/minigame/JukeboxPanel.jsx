// The content of the Jukebox modal: the two public-domain tunes the arcade
// plays as 8-bit loops, and three fan songs that only open a YouTube search.
// (Reasons and sources: src/content/jukeboxContent.js.)
import { ARCADE_TUNES, FAN_SONGS, youtubeSearchUrl } from '../../content/jukeboxContent.js'
import { BUTTON_PIXEL, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'

/** A few bouncing bars while a tune plays (static with reduced motion). */
function Equalizer() {
  return (
    <span aria-hidden="true" className="flex h-5 items-end gap-0.5">
      {[0, 150, 300, 450, 100].map((delay) => (
        <span key={delay} className="h-full w-1.5 origin-bottom bg-monitor motion-safe:animate-equalizer" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  )
}

/**
 * @param {{ playing: string | null, soundOn: boolean, onPlay: (id: string) => void, onStop: () => void }} props
 */
function JukeboxPanel({ playing, soundOn, onPlay, onStop }) {
  return (
    <div className="pixel-frame space-y-6 bg-black p-4 sm:p-6">
      <section aria-labelledby="jukebox-tunes">
        <h3 id="jukebox-tunes" className="font-pixel text-xs text-spotlight sm:text-sm">
          Arcade tunes – playing here
        </h3>
        {!soundOn && <p className="mt-2 font-display text-lg text-stone-400">Sound is off. Turn it on with the speaker in the navbar.</p>}
        <ul className="mt-3 space-y-3">
          {ARCADE_TUNES.map((tune) => {
            const isPlaying = playing === tune.id
            return (
              <li key={tune.id} className="flex flex-wrap items-center justify-between gap-3 border-2 border-stage-700 p-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-display text-2xl leading-none text-stone-100">
                    {tune.title} {isPlaying && <Equalizer />}
                  </p>
                  <p className="mt-1 text-sm text-stone-400">{tune.composer} · public domain</p>
                  <p className="text-sm text-stone-400">{tune.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => (isPlaying ? onStop() : onPlay(tune.id))}
                  disabled={!soundOn}
                  aria-pressed={isPlaying}
                  className={isPlaying ? BUTTON_PIXEL_GO : BUTTON_PIXEL}
                >
                  {isPlaying ? '■ Stop' : '▶ Play'}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="jukebox-fan-songs">
        <h3 id="jukebox-fan-songs" className="font-pixel text-xs text-spotlight sm:text-sm">
          Fan songs – open on YouTube
        </h3>
        <ul className="mt-3 space-y-2">
          {FAN_SONGS.map((song) => (
            <li key={song.title}>
              <a
                href={youtubeSearchUrl(song)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-wrap items-baseline justify-between gap-2 border-2 border-stage-700 p-3 hover:border-stone-300 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
              >
                <span className="font-display text-2xl leading-none text-stone-100">“{song.title}”</span>
                <span className="text-sm text-stone-400">Fan song by {song.artist} – opens YouTube ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-base text-stone-500 pointer-fine:lg:text-sm">Fan songs belong to their artists and open on YouTube. The arcade only plays public-domain melodies.</p>
    </div>
  )
}

export default JukeboxPanel
