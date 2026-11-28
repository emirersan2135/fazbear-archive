// Easter egg: typing 1987 anywhere (outside form fields) shows a short glitch.
//
// A note from me : "The Bite of '87" is a mysterious incident that Phone
// Guy mentions in his recorded messages in the first game. The game never
// clearly says which animatronic caused it, and fans still argue about it, so
// the site doesn't name anyone either. I just liked the idea that typing the
// year makes the archive glitch, as if it is a memory it doesn't want to show.
import { useState } from 'react'
import { useKeySequence } from '../../hooks/useKeySequence.js'
import GlitchOverlay from '../common/GlitchOverlay.jsx'
import { useAchievements } from '../../context/AchievementsContext.jsx'

function BiteOf87EasterEgg() {
  const [visible, setVisible] = useState(false)
  const { unlock } = useAchievements()

  // useKeySequence keeps the latest callback itself, so an inline function is fine.
  useKeySequence('1987', () => {
    setVisible(true)
    unlock('bite') // "The Bite of '87" star
  })

  return (
    <GlitchOverlay visible={visible} text="THE BITE OF '87" durationMs={1000} onDone={() => setVisible(false)} />
  )
}

export default BiteOf87EasterEgg
