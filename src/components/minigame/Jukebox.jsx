// The jukebox in the arcade room (a button): rounded top, neon tubes that
// slowly cycle colors, a record window with a vinyl that spins while music
// plays, and a row of track buttons. Drawn with CSS only.

/**
 * @param {{ playing: boolean, onOpen: () => void, box: { x: number, y: number, w: number, h: number } }} props
 */
function Jukebox({ playing, onOpen, box }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={playing ? 'Open the jukebox (music playing)' : 'Open the jukebox'}
      style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
      className="group absolute z-20 cursor-pointer focus-visible:outline-[0.3cqw] focus-visible:outline-offset-[0.4cqw] focus-visible:outline-monitor"
    >
      {/* Body with the rounded top */}
      <span aria-hidden="true" className="absolute inset-0 rounded-t-[50%_35%] border-[0.3cqw] border-black bg-[linear-gradient(180deg,#5b2a0f,#3a1a08_60%,#241005)]" />
      {/* Neon tubes along the arch (colors cycle, never with reduced motion) */}
      <span
        aria-hidden="true"
        className="absolute inset-[4%] bottom-[30%] rounded-t-[50%_35%] border-[0.45cqw] border-pink-400 shadow-[0_0_1.2cqw_rgb(244_114_182/0.9),inset_0_0_0.8cqw_rgb(244_114_182/0.7)] transition-[filter] group-hover:brightness-125 motion-safe:animate-neon-cycle"
      />
      {/* Record window with the vinyl */}
      <span aria-hidden="true" className="absolute inset-x-[18%] top-[22%] grid aspect-square place-items-center rounded-full border-[0.3cqw] border-amber-300/60 bg-[#120a05]">
        <span
          className={`grid size-[86%] place-items-center rounded-full bg-[repeating-radial-gradient(circle,#111_0,#111_6%,#2a2a2a_7%,#111_8%)] ${
            playing ? 'motion-safe:animate-spin motion-safe:[animation-duration:2s]' : ''
          }`}
        >
          <span className="size-[32%] rounded-full bg-red-600" />
        </span>
      </span>
      {/* Track buttons and the speaker grille */}
      <span aria-hidden="true" className="absolute inset-x-[14%] top-[62%] flex justify-between">
        {['bg-red-500', 'bg-yellow-400', 'bg-green-500', 'bg-sky-400'].map((color) => (
          <span key={color} className={`size-[1.1cqw] rounded-sm ${color}`} />
        ))}
      </span>
      <span aria-hidden="true" className="absolute inset-x-[14%] top-[70%] bottom-[6%] bg-[repeating-linear-gradient(90deg,#1a0d05_0,#1a0d05_0.3cqw,#4a2610_0.3cqw,#4a2610_0.6cqw)]" />
      <span className="absolute inset-x-0 -bottom-[7%] text-center font-pixel text-[0.6cqw] text-amber-200">JUKEBOX</span>
    </button>
  )
}

export default Jukebox
