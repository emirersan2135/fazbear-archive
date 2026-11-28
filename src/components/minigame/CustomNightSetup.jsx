// Custom Night setup: pick 4 Main Cast animatronics and set each AI level
// (0-20) with a stepper, or use a preset. Props only; the game owns the state.
import { useId } from 'react'
import Dropdown from '../common/Dropdown.jsx'
import { BUTTON_PIXEL, BUTTON_PIXEL_GO } from '../common/buttonStyles.js'
import { MAX_AI, MIN_AI, PRESETS, decodeResult, sideOf } from '../../utils/customNight.js'

const clampAi = (value) => Math.min(MAX_AI, Math.max(MIN_AI, value))

/** One slot: the animatronic and its AI level. */
function SlotRow({ index, slot, options, onChange }) {
  const labelId = useId()
  const aiId = useId()
  return (
    <div className="grid gap-2 border-2 border-stage-700 bg-stage-900 p-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <div className="flex min-w-0 flex-col gap-1">
        <span id={labelId} className="font-pixel text-[9px] text-stone-400">
          SLOT {index + 1} · {sideOf(index) === 'west' ? 'LEFT DOOR' : 'RIGHT DOOR'}
        </span>
        <Dropdown labelId={labelId} value={slot.name} onChange={(name) => onChange({ ...slot, name })} options={options} />
      </div>
      <div className="flex items-center gap-2">
        <span id={aiId} className="font-pixel text-[9px] text-stone-400">
          AI
        </span>
        <button type="button" aria-label={`Lower AI of slot ${index + 1}`} onClick={() => onChange({ ...slot, ai: clampAi(slot.ai - 1) })} className={`${BUTTON_PIXEL} w-11 px-0`}>
          −
        </button>
        <input
          type="range"
          min={MIN_AI}
          max={MAX_AI}
          value={slot.ai}
          aria-labelledby={aiId}
          aria-valuetext={`AI level ${slot.ai}`}
          onChange={(event) => onChange({ ...slot, ai: Number(event.target.value) })}
          className="w-24 accent-spotlight pointer-coarse:h-11"
        />
        <button type="button" aria-label={`Raise AI of slot ${index + 1}`} onClick={() => onChange({ ...slot, ai: clampAi(slot.ai + 1) })} className={`${BUTTON_PIXEL} w-11 px-0`}>
          +
        </button>
        <span className="w-8 text-right font-pixel text-sm text-spotlight" aria-hidden="true">
          {slot.ai}
        </span>
      </div>
    </div>
  )
}

/**
 * @param {{
 *   slots: Array<{ name: string, ai: number }>,
 *   onSlotsChange: (slots: Array<{ name: string, ai: number }>) => void,
 *   cast: object[],
 *   best: number,
 *   onStart: () => void,
 * }} props
 */
function CustomNightSetup({ slots, onSlotsChange, cast, best, onStart }) {
  const options = cast.map((character) => ({ value: character.name, label: character.displayName }))
  const bestResult = decodeResult(best)
  const names = slots.map((slot) => slot.name)
  const duplicates = new Set(names).size !== names.length

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-4">
      <p className="font-display text-xl leading-snug text-stone-300">
        Pick four animatronics and their AI level (0 = never moves, 20 = moves every time). When one reaches a door, roll the
        die: on Night N you need at least N to slam it shut.
      </p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onSlotsChange(slots.map((slot, index) => ({ ...slot, ai: preset.ai[index] })))}
            className={BUTTON_PIXEL}
          >
            {preset.label}
          </button>
        ))}
      </div>
      {slots.map((slot, index) => (
        <SlotRow
          key={index}
          index={index}
          slot={slot}
          options={options}
          onChange={(changed) => onSlotsChange(slots.map((other, otherIndex) => (otherIndex === index ? changed : other)))}
        />
      ))}
      {duplicates && <p className="font-display text-lg text-alarm">Pick four different animatronics.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-pixel text-[10px] text-stone-400">
          BEST: {bestResult.nights}/5 NIGHTS · AI TOTAL {bestResult.totalAi}
        </p>
        <button type="button" data-autofocus onClick={onStart} disabled={duplicates} className={BUTTON_PIXEL_GO}>
          Start night 1 ▶
        </button>
      </div>
    </div>
  )
}

export default CustomNightSetup
