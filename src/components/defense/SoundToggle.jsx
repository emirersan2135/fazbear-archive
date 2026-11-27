// "Sound: off / on" switch for the optional music-box sound. Off by default.
// Used next to the music box control on the Puppet's page.

/**
 * @param {{ enabled: boolean, onChange: (enabled: boolean) => void }} props
 */
function SoundToggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className="inline-flex min-h-11 items-center gap-2 rounded border border-stage-600 px-3 font-display text-lg text-stone-300 hover:border-stone-400 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
    >
      Sound:
      <span className={enabled ? 'text-monitor' : 'text-stone-500'}>{enabled ? 'on' : 'off'}</span>
    </button>
  )
}

export default SoundToggle
