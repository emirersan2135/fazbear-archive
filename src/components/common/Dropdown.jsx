// Themed dropdown that replaces the native <select> (whose OS menu breaks the
// FNaF look). Follows the WAI-ARIA "select-only combobox" pattern: focus stays
// on the trigger, aria-activedescendant points at the highlighted option.
// Used by SelectFilter (filters and the Sort control).
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

const TYPEAHEAD_RESET_MS = 600
const LIST_MAX_HEIGHT = 256 // px (max-h-64)
const LIST_MIN_HEIGHT = 120 // px: below this, open upwards if there is more room there
const NAVBAR_HEIGHT = 64 // px: the sticky navbar covers the top of the screen

/**
 * @param {{
 *   labelId: string,   // id of the visible label (aria-labelledby)
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string, count?: number }>,
 * }} props
 */
function Dropdown({ labelId, value, onChange, options }) {
  const baseId = useId()
  const triggerId = `${baseId}-trigger`
  const listboxId = `${baseId}-listbox`
  const optionId = (index) => `${baseId}-option-${index}`

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  // Where the open list fits: below or above the trigger, and how tall it may be.
  // On a landscape phone (360px high) a 256px list below the trigger would end
  // off-screen, so it gets the room that is really there.
  const [placement, setPlacement] = useState({ up: false, maxHeight: LIST_MAX_HEIGHT })
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const typeahead = useRef({ text: '', timeoutId: null })

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const selected = options[selectedIndex]

  function openList(index = selectedIndex) {
    setActiveIndex(index)
    setOpen(true)
  }

  function closeList({ focusTrigger = false } = {}) {
    setOpen(false)
    if (focusTrigger) triggerRef.current?.focus()
  }

  function selectIndex(index) {
    const option = options[index]
    if (option && option.value !== value) onChange(option.value)
    closeList({ focusTrigger: true })
  }

  // Type-ahead: typing "to" jumps to the first option starting with "to".
  function handleTypeahead(character) {
    const state = typeahead.current
    clearTimeout(state.timeoutId)
    state.text += character.toLowerCase()
    state.timeoutId = setTimeout(() => {
      state.text = ''
    }, TYPEAHEAD_RESET_MS)

    const start = open ? activeIndex : selectedIndex
    // Search after the current option first, then wrap around.
    const order = [...options.keys()].map((offset) => (start + 1 + offset) % options.length)
    const match =
      order.find((index) => options[index].label.toLowerCase().startsWith(state.text)) ??
      order.find((index) => options[index].label.toLowerCase().startsWith(character.toLowerCase()))
    if (match !== undefined) openList(match)
  }

  function handleKeyDown(event) {
    const last = options.length - 1

    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault()
        openList()
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault()
        openList(event.key === 'Home' ? 0 : last)
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        handleTypeahead(event.key)
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((index) => Math.min(last, index + 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((index) => Math.max(0, index - 1))
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(last)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        selectIndex(activeIndex)
        break
      case 'Escape':
        event.preventDefault()
        closeList({ focusTrigger: true })
        break
      case 'Tab':
        closeList() // let the browser move focus normally
        break
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          handleTypeahead(event.key)
        }
    }
  }

  // Measure the free space before the list is painted (no flash in the wrong place).
  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const screenHeight = window.visualViewport?.height ?? window.innerHeight
    const below = screenHeight - rect.bottom - 8
    const above = rect.top - NAVBAR_HEIGHT - 8
    const up = below < Math.min(LIST_MAX_HEIGHT, LIST_MIN_HEIGHT * 2) && above > below
    setPlacement({ up, maxHeight: Math.max(LIST_MIN_HEIGHT, Math.min(LIST_MAX_HEIGHT, up ? above : below)) })
  }, [open])

  // Click/tap outside closes the list.
  useEffect(() => {
    if (!open) return undefined
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  // Keep the highlighted option visible in a long, scrolling list.
  useEffect(() => {
    if (open) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' })
    // optionId only depends on baseId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex])

  // Clear a pending type-ahead timer on unmount.
  useEffect(() => () => clearTimeout(typeahead.current.timeoutId), [])

  return (
    <div ref={containerRef} className="relative">
      <div
        ref={triggerRef}
        id={triggerId}
        role="combobox"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={`${labelId} ${triggerId}`}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
        className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded border-2 bg-stage-800 pr-3 pl-3 font-display text-lg leading-none text-stone-100 select-none focus-visible:ring-2 focus-visible:ring-monitor/50 focus-visible:outline-none ${
          open ? 'border-monitor' : 'border-stone-500 hover:border-stone-300 focus-visible:border-monitor'
        }`}
      >
        <span className="truncate">{selected?.label ?? ''}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`size-4 shrink-0 text-stone-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
        </svg>
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          // Clicking an option must not blur the trigger (focus stays there).
          onMouseDown={(event) => event.preventDefault()}
          // Inline style only for the measured height (see placement above).
          style={{ maxHeight: placement.maxHeight }}
          className={`absolute inset-x-0 z-30 min-w-full overflow-y-auto border-2 ${placement.up ? 'bottom-full mb-1' : 'top-full mt-1'} border-stone-300 bg-stage-950 py-1 shadow-[0_8px_24px_rgb(0_0_0/0.6)] motion-safe:animate-monitor-up`}
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex
            const isActive = index === activeIndex
            return (
              <li
                key={option.value || '__all'}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                onClick={() => selectIndex(index)}
                onMouseMove={() => setActiveIndex(index)}
                className={`flex cursor-pointer items-start gap-2 px-3 py-2 font-display text-lg leading-tight ${
                  isActive ? 'bg-monitor text-stage-950' : 'text-stone-200'
                }`}
              >
                {/* Selected marker */}
                <span aria-hidden="true" className="w-3 shrink-0">
                  {isSelected ? '▶' : ''}
                </span>
                <span className="min-w-0 flex-1 break-words">{option.label}</span>
                {typeof option.count === 'number' && (
                  <span className={`shrink-0 ${isActive ? 'text-stage-900' : 'text-stone-500'}`}>({option.count})</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default Dropdown
