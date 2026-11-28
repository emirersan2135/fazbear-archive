// Big 8-bit banner in the games: "CORRECT!", "SAFE!", "6 AM", "GAME OVER".
const TONES = {
  good: 'border-monitor text-monitor',
  bad: 'border-alarm text-alarm',
  info: 'border-spotlight text-spotlight',
}

const SIZES = {
  md: 'px-4 py-3 text-sm sm:text-lg',
  sm: 'px-3 py-2 text-xs sm:text-sm',
}

/**
 * @param {{ text: string, tone?: 'good' | 'bad' | 'info', size?: 'md' | 'sm', className?: string }} props
 */
function PixelBanner({ text, tone = 'info', size = 'md', className = '' }) {
  return (
    <p
      className={`inline-block border-4 bg-black text-center font-pixel leading-snug motion-safe:animate-fade-in ${SIZES[size]} ${TONES[tone]} ${className}`}
    >
      {text}
    </p>
  )
}

export default PixelBanner
