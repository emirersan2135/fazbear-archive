// App entry point: mounts React into #root.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
// Global styles: Tailwind, theme tokens, custom utilities.
import './index.css'

createRoot(document.getElementById('root')).render(
  // StrictMode highlights unsafe patterns during development (no effect in production).
  <StrictMode>
    {/* BrowserRouter enables clean URLs like /animatronics/1 for react-router */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
