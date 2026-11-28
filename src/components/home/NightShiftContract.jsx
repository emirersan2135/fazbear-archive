// The night shift contract, styled like the pink Fazbear Entertainment
// paycheck. Type your name, sign, and a pen draws your signature.
// The name is saved ONLY in this browser (GuardContext / localStorage) and
// never sent anywhere. Signing is optional: the site works without it.
import { useEffect, useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGuard } from '../../context/GuardContext.jsx'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import { cleanGuardName, validateGuardName } from '../../utils/guardName.js'
import { prefersReducedMotion } from '../../utils/motion.js'

const SIGNING_MS = 1700 // matches the signature/pen animations in index.css
const REDUCED_SIGNING_MS = 500

const PAPER =
  'border-4 border-double border-pink-800/50 bg-[#fbd3e4] bg-[repeating-linear-gradient(45deg,rgb(255_255_255/0.28)_0_2px,transparent_2px_9px),repeating-linear-gradient(-45deg,rgb(190_24_93/0.06)_0_1px,transparent_1px_9px)] text-stone-900 shadow-[0_10px_30px_rgb(0_0_0/0.7)]'
const ACTION =
  'min-h-11 rounded-sm border-2 border-pink-900 px-4 font-serif font-bold uppercase text-pink-950 hover:bg-pink-900 hover:text-pink-50 focus-visible:ring-2 focus-visible:ring-pink-900 focus-visible:ring-offset-2 focus-visible:outline-none'

/** Today's date as "MM-DD-YY", like on the paycheck. */
function todayAsCheckDate() {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${String(now.getFullYear()).slice(-2)}`
}

/**
 * The handwritten signature drawn as SVG text: the outline is drawn first
 * (stroke-dashoffset animates to 0), then the letters are filled.
 */
function Signature({ name, animate, reducedMotion }) {
  let animation = ''
  // Reduced motion: no drawing, just a fade (opacity only).
  if (animate && reducedMotion) animation = 'animate-fade-only'
  else if (animate) animation = 'animate-signature'

  return (
    <svg viewBox="0 0 400 70" className="h-16 w-full" role="img" aria-label={`Signature: ${name}`}>
      <text
        x="12"
        y="52"
        className={`font-hand ${animation}`}
        fontSize="46"
        fill="#1e3a8a"
        stroke="#1e3a8a"
        strokeWidth="1"
        // A long dash + equally long offset hides the outline at the start.
        style={animate && !reducedMotion ? { strokeDasharray: 1200, strokeDashoffset: 1200 } : undefined}
      >
        {name}
      </text>
    </svg>
  )
}

/** Small fountain pen that travels along the signature line while signing. */
function Pen() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="absolute bottom-6 left-[2%] size-10 animate-pen">
      <path d="M6 34L26 6l6 4-20 28-7 3z" fill="#1f2937" />
      <path d="M6 34l1-6 5 3z" fill="#d4a017" />
      <path d="M26 6l6 4 2-3-6-4z" fill="#6b7280" />
    </svg>
  )
}

/**
 * @param {{ onClose: () => void }} props
 */
function NightShiftContract({ onClose }) {
  const { guard, signContract, clearGuard } = useGuard()
  const { unlock } = useAchievements()
  const navigate = useNavigate()
  const inputId = useId()
  const errorId = useId()
  const reducedMotion = prefersReducedMotion()

  const [name, setName] = useState(guard?.name ?? '')
  const [error, setError] = useState(null)
  // form -> signing (animation) -> signed. Already signed before: start "signed".
  const [phase, setPhase] = useState(guard ? 'signed' : 'form')

  useEffect(() => {
    if (phase !== 'signing') return undefined
    const timeoutId = setTimeout(() => setPhase('signed'), reducedMotion ? REDUCED_SIGNING_MS : SIGNING_MS)
    return () => clearTimeout(timeoutId)
  }, [phase, reducedMotion])

  function handleSubmit(event) {
    event.preventDefault()
    const problem = validateGuardName(name)
    setError(problem)
    if (problem) return
    signContract(name) // saved in this browser only
    unlock('contract') // "Night shift signed" star
    setPhase('signing')
  }

  function signAgain() {
    clearGuard()
    setPhase('form')
  }

  function startShift() {
    onClose()
    navigate('/animatronics')
  }

  const signedName = guard?.name ?? cleanGuardName(name)

  return (
    <article className={`${PAPER} p-5 sm:p-7`}>
      <div className="outline-1 outline-offset-4 outline-pink-800/30">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-pink-900/40 pb-3">
          <div>
            <p className="font-serif text-2xl font-black tracking-tight">Fazbear Entertainment</p>
            <p className="font-serif text-xs tracking-widest uppercase">Night shift contract</p>
          </div>
          <div className="text-right font-serif text-sm">
            <p>
              No. <span className="font-bold">0123</span>
            </p>
            <p>
              Date: <span className="font-hand text-2xl text-blue-900">{todayAsCheckDate()}</span>
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
            <label htmlFor={inputId} className="font-serif text-sm font-bold tracking-wide uppercase">
              Pay to the order of:
            </label>
            {phase === 'form' ? (
              <input
                id={inputId}
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={40}
                autoComplete="name"
                aria-invalid={error ? 'true' : 'false'}
                aria-describedby={error ? errorId : undefined}
                placeholder="First and last name"
                className="min-h-11 min-w-0 flex-1 border-b-2 border-pink-900/60 bg-transparent px-1 font-hand text-3xl text-blue-900 placeholder:text-pink-900/40 focus-visible:border-pink-900 focus-visible:outline-none"
              />
            ) : (
              <span id={inputId} className="flex-1 border-b-2 border-pink-900/60 px-1 font-hand text-3xl text-blue-900">
                {signedName}
              </span>
            )}
            <span className="border-2 border-pink-900/60 bg-white/40 px-3 py-1 font-serif text-lg font-bold">$120.50</span>
          </div>
          {error && (
            <p id={errorId} role="alert" className="font-serif text-sm font-bold text-red-800">
              {error}
            </p>
          )}

          <p className="border-b border-pink-900/40 pb-1 font-serif italic">One hundred twenty dollars and 50/100</p>
          <p className="font-serif text-sm">
            <span className="font-bold uppercase">Memo:</span> night shift · 12 AM – 6 AM
          </p>

          {/* Signature line */}
          <div className="relative">
            {phase !== 'form' && <Signature name={signedName} animate={phase === 'signing'} reducedMotion={reducedMotion} />}
            {phase === 'form' && <div className="h-16" />}
            {phase === 'signing' && !reducedMotion && <Pen />}
            <div className="border-t-2 border-pink-900/70 pt-1 text-right font-serif text-xs tracking-widest uppercase">
              Signature
            </div>
          </div>

          {phase === 'form' && (
            <button type="submit" className={ACTION}>
              Sign the contract
            </button>
          )}
        </form>

        {/* Announced when the signing is done */}
        <div aria-live="polite">
          {phase === 'signed' && (
            <div className="mt-4 space-y-3">
              <p className="font-hand text-3xl text-blue-900">Good job, sport! (You&apos;ve earned some overtime!)</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={startShift} className={ACTION}>
                  Start your night shift
                </button>
                <button type="button" onClick={signAgain} className={`${ACTION} border-pink-900/50 text-pink-900/80`}>
                  Sign again
                </button>
              </div>
              <p className="font-serif text-xs text-pink-950/70">Your name is saved only in this browser.</p>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default NightShiftContract
