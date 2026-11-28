// App entry point: mounts React into #root.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { FavoritesProvider } from './context/FavoritesContext.jsx'
import { GuardProvider } from './context/GuardContext.jsx'
import { SoundProvider } from './context/SoundContext.jsx'
import { AchievementsProvider } from './context/AchievementsContext.jsx'
// Global styles: Tailwind, theme tokens, custom utilities.
import './index.css'

createRoot(document.getElementById('root')).render(
  // StrictMode highlights unsafe patterns during development (no effect in production).
  <StrictMode>
    {/* BrowserRouter enables clean URLs like /animatronics/1 for react-router */}
    <BrowserRouter>
      {/* Favorites are available to every page and component */}
      <FavoritesProvider>
        {/* The guard who signed the night shift contract (navbar + home page) */}
        <GuardProvider>
          {/* Global sound setting (navbar speaker): phone ring and music box */}
          <SoundProvider>
            {/* Stars and arcade prizes (whole site, saved in the browser) */}
            <AchievementsProvider>
              <App />
            </AchievementsProvider>
          </SoundProvider>
        </GuardProvider>
      </FavoritesProvider>
    </BrowserRouter>
  </StrictMode>,
)
