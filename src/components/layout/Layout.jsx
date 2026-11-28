// Shared frame of every page: skip link, navbar, page content, footer, and the
// global extras (scroll reset, camera transition, easter eggs).
// It is the parent "layout route" in App.jsx and stays mounted while the user
// navigates, so its children (e.g. the night clock) keep their state.
import { Outlet } from 'react-router-dom'
import { CameraMapProvider } from '../../context/CameraMapContext.jsx'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import ScrollToTop from './ScrollToTop.jsx'
import CameraTransition from './CameraTransition.jsx'
import GoldenFreddyEasterEgg from './GoldenFreddyEasterEgg.jsx'
import BiteOf87EasterEgg from './BiteOf87EasterEgg.jsx'
import AchievementToast from '../achievements/AchievementToast.jsx'

function Layout() {
  return (
    // The camera map panel's open state is shared by the navbar and the office's CRT monitor.
    <CameraMapProvider>
    <div className="pizzeria-floor flex min-h-screen flex-col supports-[height:100dvh]:min-h-dvh">
      {/* Keyboard users can jump past the navbar. Hidden until it gets focus. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-80 focus:rounded focus:bg-spotlight focus:px-4 focus:py-2 focus:font-semibold focus:text-stage-950"
      >
        Skip to content
      </a>

      <Navbar />

      {/* Same max width and padding for every page. tabIndex lets the skip link move focus here. */}
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 focus:outline-none sm:px-6">
        <Outlet />
      </main>

      {/* Faint red/black checkered strip above the footer, like the pizzeria walls */}
      <div
        aria-hidden="true"
        className="h-3 bg-[conic-gradient(#6f1414_25%,#0b0b0b_0_50%,#6f1414_0_75%,#0b0b0b_0)] bg-size-[12px_12px] opacity-40"
      />
      <Footer />

      {/* Global extras: they render nothing (or fixed overlays) */}
      <ScrollToTop />
      <CameraTransition />
      <GoldenFreddyEasterEgg />
      <BiteOf87EasterEgg />
      <AchievementToast />
    </div>
    </CameraMapProvider>
  )
}

export default Layout
