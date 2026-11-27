// useDocumentTitle: sets the browser tab title for the current page.
// Used by: every page, e.g. "Springtrap · Fazbear Archive".
import { useEffect } from 'react'

const SITE_NAME = 'Fazbear Archive'

/**
 * Sets document.title to "<title> · Fazbear Archive", or just the site name.
 *
 * @param {string} [title] Page-specific part of the title.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    const text = typeof title === 'string' ? title.trim() : ''
    document.title = text ? `${text} · ${SITE_NAME}` : SITE_NAME
  }, [title])
}
