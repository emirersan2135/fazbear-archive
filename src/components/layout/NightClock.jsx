// Decorative FNaF-style HUD in the navbar: in-game hour, power left and a usage bar.
//
// A note from me (Emir): in Five Nights at Freddy's you are the night guard and
// you have to survive from 12 AM until 6 AM. The doors and lights use power, and
// the power slowly runs out during the night. I wanted the site to feel like a
// shift, so the clock starts at 12 AM when you open it and moves toward 6 AM
// while you browse. It is only for atmosphere: nothing happens when power is low.
//
// Where the state lives: this component is rendered by the Navbar, which is
// part of the Layout route. The Layout stays mounted while you change pages, so
// the clock never resets on navigation. Keeping the state here (and not in
// Layout) means only this small component re-renders every second, not every page.
import { useEffect, useState } from 'react'

const SECONDS_PER_HOUR = 90 // one in-game hour = 90 real seconds
const SECONDS_PER_POWER_PERCENT = 5 // lose 1% power every 5 seconds
const END_HOUR = 6
const END_SECONDS = END_HOUR * SECONDS_PER_HOUR // after this nothing changes anymore

// The usage bar wanders a little, like turning lights and doors on and off.
const USAGE_PATTERN = [1, 2, 1, 3, 2, 1, 4, 2, 1, 2]
// Bar colors like the game: green, green, yellow, red.
const SEGMENT_COLORS = ['bg-monitor', 'bg-monitor', 'bg-spotlight', 'bg-alarm']

/** 0 -> "12 AM", 3 -> "3 AM" */
function formatHour(hour) {
  return `${hour === 0 ? 12 : hour} AM`
}

function NightClock() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  // One interval for the whole clock. It stops itself at 6 AM.
  useEffect(() => {
    const startedAt = Date.now()
    const intervalId = setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000)
      setElapsedSeconds(seconds)
      if (seconds >= END_SECONDS) clearInterval(intervalId)
    }, 1000)
    return () => clearInterval(intervalId)
  }, [])

  const hour = Math.min(END_HOUR, Math.floor(elapsedSeconds / SECONDS_PER_HOUR))
  const power = Math.max(1, 99 - Math.floor(elapsedSeconds / SECONDS_PER_POWER_PERCENT))
  const usage = USAGE_PATTERN[Math.floor(elapsedSeconds / 6) % USAGE_PATTERN.length]
  const isMorning = hour === END_HOUR

  // At 6 AM: the time blinks a few times in green, like the "6 AM" win screen.
  const timeClass = isMorning ? 'animate-blink text-monitor [animation-iteration-count:5]' : 'text-stone-100'

  return (
    <div aria-hidden="true" className="select-none font-display leading-none">
      {/* Compact version for small and medium screens */}
      <div className="flex flex-col items-end xl:hidden">
        <span className={`text-xl ${timeClass}`}>{formatHour(hour)}</span>
        <span className="text-base text-stone-400">{power}%</span>
      </div>

      {/* Full HUD on wide screens */}
      <div className="hidden items-center gap-3 xl:flex">
        <div className="flex flex-col items-start gap-1">
          <span className="text-lg text-stone-300">
            Power left: <span className="text-stone-100">{power}%</span>
          </span>
          <span className="flex items-center gap-1 text-base text-stone-400">
            Usage:
            {SEGMENT_COLORS.map((color, index) => (
              <span
                key={color + index}
                className={`h-3 w-2 rounded-[1px] ${index < usage ? color : 'bg-stage-700'}`}
              />
            ))}
          </span>
        </div>
        <span className={`text-3xl ${timeClass}`}>{formatHour(hour)}</span>
      </div>
    </div>
  )
}

export default NightClock
