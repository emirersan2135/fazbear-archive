// Small themed button that starts the mask or flashlight effect.
// Used by DefenseFeed (the Puppet uses MusicBoxControl instead).

function MaskIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {/* Bear head with two eye holes */}
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <path d="M4 13c0-4.5 3.5-7.5 8-7.5s8 3 8 7.5-3.5 8-8 8-8-3.5-8-8z" />
      <ellipse cx="9" cy="12" rx="1.7" ry="1.4" fill="currentColor" />
      <ellipse cx="15" cy="12" rx="1.7" ry="1.4" fill="currentColor" />
    </svg>
  )
}

function FlashlightIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M8 3h8v4l-2 3v10H10V10L8 7z" strokeLinejoin="round" />
      <path d="M12 13v2" strokeLinecap="round" />
    </svg>
  )
}

const ICONS = { mask: MaskIcon, flashlight: FlashlightIcon }

/**
 * @param {{
 *   defense: { id: string, label: string, ariaLabel: string },
 *   onClick: () => void,
 *   disabled?: boolean,   // true while the effect is running
 * }} props
 */
function DefenseButton({ defense, onClick, disabled = false }) {
  const Icon = ICONS[defense.id] ?? MaskIcon

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={defense.ariaLabel}
      className="inline-flex min-h-11 items-center gap-2 rounded border-2 border-stone-300 bg-stage-800 px-4 font-display text-xl text-stone-100 transition-colors hover:border-monitor hover:text-monitor focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-stone-300 disabled:hover:text-stone-100"
    >
      <Icon />
      {defense.label}
    </button>
  )
}

export default DefenseButton
