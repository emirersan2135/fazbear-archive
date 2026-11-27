// Scrolls to the top when the page (pathname) changes. Without this, React
// Router keeps the old scroll position, so a new page could open half-way down.
// Query-string changes (search, filters) are ignored on purpose.
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default ScrollToTop
