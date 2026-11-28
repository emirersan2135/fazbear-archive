// Route table of the site. Every page is a child of the Layout route, so the
// navbar, footer and global extras stay mounted while only the page changes.
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import CharactersPage from './pages/CharactersPage.jsx'
import CharacterDetailPage from './pages/CharacterDetailPage.jsx'
import LocationsPage from './pages/LocationsPage.jsx'
import LocationDetailPage from './pages/LocationDetailPage.jsx'
import BooksPage from './pages/BooksPage.jsx'
import BookDetailPage from './pages/BookDetailPage.jsx'
import FavoritesPage from './pages/FavoritesPage.jsx'
import TimelinePage from './pages/TimelinePage.jsx'
import ComparePage from './pages/ComparePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// The arcade (four games, the jukebox) is the biggest page, so its code is
// loaded only when someone opens /minigame (code splitting with React.lazy).
const MinigamePage = lazy(() => import('./pages/MinigamePage.jsx'))

/** Shown for a moment while the arcade's code downloads. */
function PageLoading() {
  return <p className="py-20 text-center font-pixel text-xs text-monitor">LOADING…</p>
}

function App() {
  return (
    <Routes>
      {/* Layout route: no path of its own, renders the page in its <Outlet /> */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/animatronics" element={<CharactersPage />} />
        <Route path="/animatronics/:id" element={<CharacterDetailPage />} />
        <Route path="/locations" element={<LocationsPage />} />
        <Route path="/locations/:id" element={<LocationDetailPage />} />
        <Route path="/books" element={<BooksPage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />
        <Route
          path="/minigame"
          element={
            <Suspense fallback={<PageLoading />}>
              <MinigamePage />
            </Suspense>
          }
        />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/compare" element={<ComparePage />} />
        {/* Any other URL: 404 page */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
