// The row of seven stars under the home page title. It is a button that opens
// the "Night records" modal: every star with its description (unlocked) or a
// hint (locked), and the reset buttons for the stars and the arcade prizes.
import { useState } from 'react'
import { useAchievements } from '../../context/AchievementsContext.jsx'
import Modal from '../common/Modal.jsx'
import ConfirmButton from '../common/ConfirmButton.jsx'
import PixelStar from './PixelStar.jsx'

function StarRow() {
  const { achievements, unlockedCount, total, prizeCount, resetAchievements, resetPrizes } = useAchievements()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Night records: ${unlockedCount} of ${total} stars`}
        className="mt-3 inline-flex items-center gap-1.5 rounded pointer-coarse:min-h-11 focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none"
      >
        {achievements.map((achievement) => (
          <PixelStar key={achievement.id} unlocked={achievement.unlocked} className="size-6 sm:size-7" />
        ))}
        <span className="ml-2 font-pixel text-[9px] text-stone-400">
          {unlockedCount}/{total}
        </span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Night records" size="md">
        <div className="pixel-frame space-y-4 bg-black p-4 sm:p-6">
          <p className="font-pixel text-xs text-spotlight">
            {unlockedCount} / {total} stars
          </p>
          <ul className="space-y-3">
            {achievements.map((achievement) => (
              <li key={achievement.id} className="flex items-start gap-3 border-2 border-stage-700 p-3">
                {achievement.unlocked ? (
                  <PixelStar unlocked className="size-7 shrink-0" />
                ) : (
                  <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center border-2 border-stage-600 font-pixel text-xs text-stone-500">
                    ?
                  </span>
                )}
                <div>
                  <p className={`font-display text-2xl leading-none ${achievement.unlocked ? 'text-stone-100' : 'text-stone-500'}`}>
                    {achievement.title}
                    <span className="sr-only">{achievement.unlocked ? ' (unlocked)' : ' (locked)'}</span>
                  </p>
                  <p className="mt-1 text-base text-stone-400">{achievement.unlocked ? achievement.description : achievement.hint}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 border-t border-stage-700 pt-4">
            <ConfirmButton label="Reset stars" question="Reset all stars?" onConfirm={resetAchievements} disabled={unlockedCount === 0} />
            <ConfirmButton label="Reset prizes" question="Reset all arcade prizes?" onConfirm={resetPrizes} disabled={prizeCount === 0} />
          </div>
        </div>
      </Modal>
    </>
  )
}

export default StarRow
