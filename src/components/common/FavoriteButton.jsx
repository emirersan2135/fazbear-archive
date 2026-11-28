// Star toggle that adds/removes an item from the favorites (FavoritesContext).
// Used on every card and on the detail pages.
import { useFavorites } from '../../context/FavoritesContext.jsx'

const SIZE_CLASSES = {
  sm: 'size-9 pointer-coarse:size-11 [&>svg]:size-5', // 44px on touch screens
  md: 'size-11 [&>svg]:size-6',
}

/**
 * @param {{
 *   item: { kind: 'animatronic' | 'location' | 'book', id: number, name: string, subtitle?: string, img?: string },
 *   size?: 'sm' | 'md',
 * }} props
 */
function FavoriteButton({ item, size = 'sm' }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const active = isFavorite(item.kind, item.id)

  function handleClick(event) {
    // Inside a card: don't let the click reach a surrounding link.
    event.preventDefault()
    event.stopPropagation()
    toggleFavorite(item)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${item.name} from favorites` : `Add ${item.name} to favorites`}
      className={`grid shrink-0 place-items-center rounded-full border bg-stage-950/80 backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none ${
        SIZE_CLASSES[size] ?? SIZE_CLASSES.sm
      } ${
        active
          ? 'border-spotlight text-spotlight'
          : 'border-stage-600 text-stone-300 hover:border-spotlight hover:text-spotlight'
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
        <path
          strokeLinejoin="round"
          d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"
        />
      </svg>
    </button>
  )
}

export default FavoriteButton
