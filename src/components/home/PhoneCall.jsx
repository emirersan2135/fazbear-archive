// "Incoming call…": answer it and a recorded message (an API quote) is typed
// out like a voicemail transcript.
//
// A note from me: in the first game, Phone Guy leaves a recorded message at the
// start of each night. He explains the job, and by accident he tells you a lot
// of the lore too. I wanted the home page to "call" you the same way, so every
// answered call plays one of the recorded messages from the archive.
import { useMemo, useState } from 'react'
import { useTypewriter } from '../../hooks/useTypewriter.js'
import { BUTTON_MONITOR, BUTTON_QUIET, BUTTON_SPOTLIGHT } from '../common/buttonStyles.js'

const MS_PER_CHARACTER = 30

function pickRandom(list, exceptId) {
  const options = list.length > 1 ? list.filter((item) => item.id !== exceptId) : list
  return options[Math.floor(Math.random() * options.length)] ?? null
}

function PhoneIcon({ ringing }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`size-10 text-monitor ${ringing ? 'motion-safe:animate-ring' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinejoin="round"
        d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"
      />
    </svg>
  )
}

/**
 * The typed message. It is hidden from screen readers (letter-by-letter text
 * would be read in pieces); PhoneCall's live region announces the full text once.
 */
function Message({ quote }) {
  const { shown, done, skip } = useTypewriter(quote.quote, MS_PER_CHARACTER)
  return (
    <div>
      <blockquote aria-hidden="true" className="min-h-24 whitespace-pre-line font-display text-xl leading-snug text-stone-100">
        “{shown}
        {done ? '”' : <span className="ml-0.5 inline-block w-2 animate-blink bg-monitor">&nbsp;</span>}
      </blockquote>
      <p aria-hidden="true" className="mt-2 font-display text-lg text-spotlight">
        — {quote.said}
      </p>
      {!done && (
        <button type="button" onClick={skip} className={`mt-3 ${BUTTON_QUIET}`}>
          Skip
        </button>
      )}
    </div>
  )
}

/**
 * @param {{ quotesRequest: { data: object[] | null, loading: boolean, error: Error | null, retry: () => void } }} props
 */
function PhoneCall({ quotesRequest }) {
  const [status, setStatus] = useState('ringing') // ringing | answered | declined
  const [quoteId, setQuoteId] = useState(null)
  const quotes = useMemo(() => quotesRequest.data ?? [], [quotesRequest.data])

  // First answer: prefer Phone Guy himself; then any speaker.
  function answer() {
    const phoneGuy = quotes.filter((quote) => quote.said.toLowerCase() === 'phone guy')
    setQuoteId(pickRandom(phoneGuy.length > 0 ? phoneGuy : quotes)?.id ?? null)
    setStatus('answered')
  }

  function nextMessage() {
    setQuoteId(pickRandom(quotes, quoteId)?.id ?? null)
  }

  // If the call was answered before the quotes arrived, pick one as soon as they do.
  const quote =
    quotes.find((item) => item.id === quoteId) ?? (status === 'answered' && quotes.length > 0 ? quotes[0] : null)

  return (
    <section aria-labelledby="phone-title" className="rounded border-2 border-stage-600 bg-stage-900 p-5 sm:p-6">
      {/* Always mounted, so screen readers notice the change and read the full message once */}
      <p aria-live="polite" className="sr-only">
        {status === 'answered' && quote ? `${quote.quote} — ${quote.said}` : ''}
      </p>

      <div className="flex items-center gap-4">
        <PhoneIcon ringing={status === 'ringing'} />
        <div>
          <h2 id="phone-title" className="font-display text-3xl leading-none text-stone-100">
            {status === 'ringing' && 'Incoming call…'}
            {status === 'answered' && 'Recorded message'}
            {status === 'declined' && 'Call declined'}
          </h2>
          <p className="font-display text-lg leading-tight text-stone-400">Night 1 · Freddy Fazbear&apos;s Pizza</p>
        </div>
      </div>

      <div className="mt-5">
        {status === 'ringing' && (
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={answer} className={BUTTON_MONITOR}>
              Answer
            </button>
            <button type="button" onClick={() => setStatus('declined')} className={BUTTON_QUIET}>
              Decline
            </button>
          </div>
        )}

        {status === 'declined' && (
          <div className="space-y-3">
            <p className="text-stone-300">Call declined. The archive will call back.</p>
            <button type="button" onClick={() => setStatus('ringing')} className={BUTTON_MONITOR}>
              Call back
            </button>
          </div>
        )}

        {status === 'answered' && (
          <>
            {quotesRequest.loading && <p className="font-display text-xl text-monitor">Dialing…</p>}
            {quotesRequest.error && (
              <p className="text-stone-400">
                The line is dead.{' '}
                <button
                  type="button"
                  onClick={quotesRequest.retry}
                  className="rounded text-monitor underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
                >
                  Retry
                </button>
              </p>
            )}
            {quote && (
              <>
                {/* key: a new message restarts the typewriter */}
                <Message key={quote.id} quote={quote} />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={nextMessage} className={BUTTON_SPOTLIGHT}>
                    Next message
                  </button>
                  <button type="button" onClick={() => setStatus('ringing')} className={BUTTON_QUIET}>
                    Hang up
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default PhoneCall
