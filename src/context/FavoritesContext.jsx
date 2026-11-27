// Favorites: global state shared by the whole app (favorite buttons on cards
// and detail pages, the count in the navbar, the /favorites page).
// Context is used instead of props so we don't pass favorites through every
// layer of components. The list is saved in localStorage.
import { createContext, useCallback, useContext, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

const STORAGE_KEY = 'fazbear-favorites:v1'

/** The three kinds of things that can be favorited. */
export const FAVORITE_KINDS = ['animatronic', 'location', 'book']

const FavoritesContext = createContext(null)

/**
 * Cleans one item into the shape { kind, id, name, subtitle, img },
 * or returns null if it is broken (unknown kind, no id, no name).
 *
 * @param {any} item
 */
function toFavoriteItem(item) {
  if (!item || typeof item !== 'object') return null
  const id = Number(item.id)
  const name = typeof item.name === 'string' ? item.name.trim() : ''
  if (!FAVORITE_KINDS.includes(item.kind) || !Number.isFinite(id) || !name) return null
  return {
    kind: item.kind,
    id,
    name,
    subtitle: typeof item.subtitle === 'string' ? item.subtitle : '',
    img: typeof item.img === 'string' ? item.img : '',
  }
}

/**
 * validate() for useLocalStorage: anything that is not an array is rejected
 * (-> empty list), broken items are dropped, the rest is kept.
 *
 * @param {any} stored Parsed value from localStorage.
 */
function validateFavorites(stored) {
  if (!Array.isArray(stored)) return undefined
  return stored.map(toFavoriteItem).filter(Boolean)
}

const sameItem = (item, kind, id) => item.kind === kind && item.id === Number(id)

/**
 * Provides the favorites list to every component inside it.
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useLocalStorage(STORAGE_KEY, [], validateFavorites)

  // useCallback keeps each function the same object between renders (it only
  // changes when what it reads changes), so consumers don't re-render for nothing.
  const isFavorite = useCallback(
    (kind, id) => favorites.some((item) => sameItem(item, kind, id)),
    [favorites],
  )

  const toggleFavorite = useCallback(
    (item) => {
      const clean = toFavoriteItem(item)
      if (!clean) return // ignore broken input instead of storing it
      setFavorites((prev) =>
        prev.some((fav) => sameItem(fav, clean.kind, clean.id))
          ? prev.filter((fav) => !sameItem(fav, clean.kind, clean.id))
          : [...prev, clean],
      )
    },
    [setFavorites],
  )

  const removeFavorite = useCallback(
    (kind, id) => setFavorites((prev) => prev.filter((fav) => !sameItem(fav, kind, id))),
    [setFavorites],
  )

  const clearFavorites = useCallback(() => setFavorites([]), [setFavorites])

  // useMemo: the context value object is only re-created when favorites change.
  // A new object on every Provider render would re-render EVERY component that
  // calls useFavorites(), even when nothing about favorites changed.
  const value = useMemo(
    () => ({
      favorites,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      clearFavorites,
      count: favorites.length,
    }),
    [favorites, isFavorite, toggleFavorite, removeFavorite, clearFavorites],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

/**
 * Access the favorites from any component inside <FavoritesProvider>.
 *
 * @returns {{
 *   favorites: Array<{ kind: string, id: number, name: string, subtitle: string, img: string }>,
 *   isFavorite: (kind: string, id: number) => boolean,
 *   toggleFavorite: (item: object) => void,
 *   removeFavorite: (kind: string, id: number) => void,
 *   clearFavorites: () => void,
 *   count: number,
 * }}
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (context === null) {
    throw new Error('useFavorites() must be used inside <FavoritesProvider>. Wrap the app with it in main.jsx.')
  }
  return context
}
