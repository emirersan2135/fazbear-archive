// Classic 8-bit text box: black box with a thick pixel frame, an optional
// speaker label, typewriter text, a blinking "▼" and several pages.
// Used for the home page intro, the Phone Guy call and the office captions.
//
// Accessibility: "Read all" shows every page at once (nothing is hidden behind
// clicks). While typing, the visible text is hidden from screen readers and the
// full page is announced once through a live region instead.
import { useEffect, useRef, useState } from 'react'
import { useTypewriter } from '../../hooks/useTypewriter.js'
import { BUTTON_PIXEL as PIXEL_BUTTON } from './buttonStyles.js'

/**
 * @param {{
 *   pages: string[],
 *   speaker?: string,            // label in the top-left corner, e.g. "PHONE GUY"
 *   nextLabel?: string,          // e.g. "Next" or "Next message"
 *   endContent?: import('react').ReactNode,  // shown after the last page (e.g. "Hang up")
 *   msPerChar?: number,
 *   allowReadAll?: boolean,
 *   textClassName?: string,      // size of the paragraph text
 *   onEnd?: () => void,          // called once when the end is reached (last page typed, or "Read all")
 * }} props
 */
function PixelDialog({
  pages,
  speaker,
  nextLabel = 'Next',
  endContent = null,
  msPerChar = 25,
  allowReadAll = true,
  textClassName = 'text-xl sm:text-2xl',
  onEnd,
}) {
  const [pageIndex, setPageIndex] = useState(0)
  const [readAll, setReadAll] = useState(false)
  const safeIndex = Math.min(pageIndex, Math.max(0, pages.length - 1))
  const page = pages[safeIndex] ?? ''
  const { shown, done, skip } = useTypewriter(page, msPerChar)
  const isLast = safeIndex >= pages.length - 1

  // The end is reached: tell the parent (e.g. the phone call star).
  const ended = pages.length > 0 && (readAll || (done && isLast))
  const onEndRef = useRef(onEnd)
  useEffect(() => {
    onEndRef.current = onEnd
  })
  useEffect(() => {
    if (ended) onEndRef.current?.()
  }, [ended])

  // One action for the button and for Enter/Space: finish typing, else go on.
  function advance() {
    if (!done) skip()
    else if (!isLast) setPageIndex(safeIndex + 1)
  }

  function handleKeyDown(event) {
    // Only when the box itself has focus (not a button inside it).
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      advance()
    }
  }

  return (
    <div className="pixel-frame relative bg-black p-4 pt-6 sm:p-5 sm:pt-7">
      {speaker && (
        <p className="absolute -top-3 left-3 border-2 border-stone-100 bg-black px-2 py-1 font-pixel text-[10px] leading-none text-monitor sm:text-xs">
          {speaker}
        </p>
      )}

      {readAll ? (
        <div className={`space-y-4 font-display leading-snug text-stone-100 ${textClassName}`}>
          {pages.map((text) => (
            <p key={text.slice(0, 32)}>{text}</p>
          ))}
        </div>
      ) : (
        <>
          {/* Focusable so Enter/Space continue the text */}
          <div
            tabIndex={0}
            role="group"
            aria-label={`${speaker ? `${speaker}, ` : ''}page ${safeIndex + 1} of ${pages.length}. Press Enter to continue.`}
            onKeyDown={handleKeyDown}
            onClick={advance}
            className="cursor-pointer focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
          >
            <p aria-hidden="true" className={`min-h-[4lh] font-display leading-snug whitespace-pre-line text-stone-100 ${textClassName}`}>
              {shown}
              {!done && <span className="ml-0.5 inline-block w-2 animate-blink bg-stone-100">&nbsp;</span>}
            </p>
            {done && !isLast && (
              <span aria-hidden="true" className="absolute right-4 bottom-3 animate-blink font-pixel text-xs text-stone-100">
                ▼
              </span>
            )}
          </div>
          {/* The full page, announced once */}
          <p aria-live="polite" className="sr-only">
            {page}
          </p>
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!readAll && !done && (
          <button type="button" onClick={skip} className={PIXEL_BUTTON}>
            Skip
          </button>
        )}
        {!readAll && done && !isLast && (
          <button type="button" onClick={advance} className={PIXEL_BUTTON}>
            ▶ {nextLabel}
          </button>
        )}
        {(readAll || (done && isLast)) && endContent}
        {allowReadAll && pages.length > 0 && (
          <button
            type="button"
            aria-pressed={readAll}
            onClick={() => setReadAll((value) => !value)}
            className={`${PIXEL_BUTTON} ml-auto`}
          >
            {readAll ? 'Page view' : 'Read all'}
          </button>
        )}
        {!readAll && pages.length > 1 && (
          <span aria-hidden="true" className="font-pixel text-[10px] text-stone-500">
            {safeIndex + 1}/{pages.length}
          </span>
        )}
      </div>
    </div>
  )
}

export default PixelDialog
