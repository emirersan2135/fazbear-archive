// A list of color names from the API, each with a small swatch.
// Used for "Colors" and "Eye color" on the animatronic detail page.
import { getColorHex } from '../../utils/colors.js'

/**
 * @param {{ colors: string[] }} props
 */
function ColorSwatches({ colors }) {
  if (colors.length === 0) return <span className="text-stone-400">Unknown</span>

  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {colors.map((color) => (
        <li key={color} className="inline-flex items-center gap-1.5">
          {/* Decorative: the color name next to it carries the meaning */}
          <span
            aria-hidden="true"
            className="inline-block size-3.5 rounded-full border border-stone-500"
            style={{ backgroundColor: getColorHex(color) }}
          />
          {color}
        </li>
      ))}
    </ul>
  )
}

export default ColorSwatches
