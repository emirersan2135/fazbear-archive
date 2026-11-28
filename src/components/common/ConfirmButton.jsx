// A small button with an inline confirmation step: the first click asks
// "Are you sure?" with Yes / Cancel next to it, no dialog on top of a dialog.
import { useState } from 'react'
import { BUTTON_PIXEL, BUTTON_PIXEL_ALARM } from './buttonStyles.js'

/**
 * @param {{ label: string, question: string, onConfirm: () => void, disabled?: boolean }} props
 */
function ConfirmButton({ label, question, onConfirm, disabled = false }) {
  const [asking, setAsking] = useState(false)

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} disabled={disabled} className={BUTTON_PIXEL}>
        {label}
      </button>
    )
  }
  return (
    <span role="group" aria-label={question} className="inline-flex flex-wrap items-center gap-2">
      <span className="font-pixel text-[10px] text-alarm">{question}</span>
      <button
        type="button"
        autoFocus
        onClick={() => {
          onConfirm()
          setAsking(false)
        }}
        className={BUTTON_PIXEL_ALARM}
      >
        Yes, reset
      </button>
      <button type="button" onClick={() => setAsking(false)} className={BUTTON_PIXEL}>
        Cancel
      </button>
    </span>
  )
}

export default ConfirmButton
