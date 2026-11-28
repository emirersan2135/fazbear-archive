// The Phone Guy call in a modal: it rings, you answer, and his recorded
// messages from the API are typed out one after another in a PixelDialog.
//
// A note from me: in the first game, Phone Guy leaves a recorded message at the
// start of each night. He explains the job, and by accident he tells you a lot
// of the lore too. So the office calls you when you arrive, and only Phone
// Guy's own messages from the API are played, nothing else.
//
// While it rings, an old telephone bell plays (Web Audio, see usePhoneRing).
import { useEffect, useState } from 'react'
import PixelDialog from '../common/PixelDialog.jsx'
import { BUTTON_PIXEL, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'
import { usePhoneRing } from '../../hooks/usePhoneRing.js'
import { useAchievements } from '../../context/AchievementsContext.jsx'

const DECLINE_CLOSE_MS = 1200

function PhoneIcon() {
  return (
    <span className="relative grid size-20 place-items-center">
      {/* Pulsing rings (never with reduced motion) */}
      <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-monitor/60 motion-safe:animate-ping" />
      <svg viewBox="0 0 24 24" aria-hidden="true" className="relative size-12 text-monitor motion-safe:animate-ring" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinejoin="round" d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
      </svg>
    </span>
  )
}

/**
 * @param {{
 *   messages: Array<{ id: number, quote: string, said: string }>, // Phone Guy quotes, in order
 *   onClose: () => void,
 * }} props
 */
function PhoneGuyCall({ messages, onClose }) {
  const [status, setStatus] = useState('ringing') // ringing | answered | declined
  // Rings only while the status is "ringing"; Answer/Decline/closing stop it.
  const { needsTap, enableSound } = usePhoneRing(status === 'ringing')
  const { unlock } = useAchievements()

  // "Call declined." stays for a moment, then the modal closes.
  useEffect(() => {
    if (status !== 'declined') return undefined
    const timeoutId = setTimeout(onClose, DECLINE_CLOSE_MS)
    return () => clearTimeout(timeoutId)
  }, [status, onClose])

  if (status === 'answered') {
    return (
      <PixelDialog
        pages={messages.map((message) => message.quote)}
        speaker="PHONE GUY"
        nextLabel="Next message"
        msPerChar={28}
        onEnd={() => unlock('phone')} // "Message received" star
        endContent={
          <>
            <span className="font-pixel text-[10px] text-stone-400 sm:text-xs">End of recorded messages.</span>
            <button type="button" onClick={onClose} className={BUTTON_PIXEL}>
              Hang up
            </button>
          </>
        }
      />
    )
  }

  return (
    <div className="pixel-frame flex flex-col items-center gap-4 bg-black p-6 text-center sm:p-8">
      {status === 'ringing' ? (
        <>
          <PhoneIcon />
          <p className="font-pixel text-sm text-stone-100 sm:text-base">INCOMING CALL</p>
          <p className="font-display text-2xl text-stone-400">Night 1 · Freddy Fazbear&apos;s Pizza</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setStatus('answered')} className={BUTTON_PIXEL_GO}>
              Answer
            </button>
            <button type="button" onClick={() => setStatus('declined')} className={BUTTON_PIXEL}>
              Decline
            </button>
          </div>
          {/* The browser blocked the sound until the visitor interacts with the page */}
          {needsTap && (
            <button type="button" onClick={enableSound} className={BUTTON_PIXEL}>
              <span aria-hidden="true">🔊</span> Tap for sound
            </button>
          )}
        </>
      ) : (
        <p role="status" className="font-pixel text-sm text-stone-300">
          Call declined.
        </p>
      )}
    </div>
  )
}

export default PhoneGuyCall
