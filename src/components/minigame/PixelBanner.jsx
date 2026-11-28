// Big 8-bit banner in the games: "CORRECT!", "SAFE!", "6 AM", "GAME OVER".
const TONES = {
  good: 'border-monitor text-monitor',
  bad: 'border-alarm text-alarm',
  info: 'border-spotlight text-spotlight',
}

/**
 * @param {{ text: string, tone?: 'good' | 'bad' | 'info', className?: string }} props
 */
function PixelBanner({ text, tone = 'info', className = '' }) {
  return (
    <p
      className={`inline-block border-4 bg-black px-4 py-3 text-center font-pixel text-sm leading-snug motion-safe:animate-fade-in sm:text-lg ${TONES[tone]} ${className}`}
    >
      {text}
    </p>
  )
}

export default PixelBanner
