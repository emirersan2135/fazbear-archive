// useDocumentTitle: sets the browser tab title for the current page.
// Used by: every page, e.g. "Springtrap · Fazbear Archive".
import { useEffect } from 'react'

const SITE_NAME = 'Fazbear Archive'
// Same as the <title> in index.html (used by the home page).
const FULL_TITLE = "Fazbear Archive – Five Nights at Freddy's Wiki"

/**
 * Sets document.title to "<title> · Fazbear Archive", or the full site title
 * when no title is given.
 *
 * @param {string} [title] Page-specific part of the title.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    const text = typeof title === 'string' ? title.trim() : ''
    document.title = text ? `${text} · ${SITE_NAME}` : FULL_TITLE
  }, [title])
}
