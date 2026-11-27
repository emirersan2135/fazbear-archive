// Home page hero: the Show Stage in the dark. Freddy, Bonnie and Chica stand
// on stage, Foxy peeks out from behind the Pirate Cove curtain, and a soft
// flashlight beam follows the mouse to reveal them.
//
// How the flashlight works: a black layer covers the stage. Its CSS mask is a
// radial gradient with a transparent hole at (--beam-x, --beam-y). On every
// pointermove we only update those two CSS variables on the element (no React
// re-render). Touch screens and reduced motion get a normally lit stage instead.
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ApiImage from '../common/ApiImage.jsx'
import { BUTTON_MONITOR, BUTTON_QUIET, BUTTON_SOLID } from '../common/buttonStyles.js'
import { prefersReducedMotion } from '../../utils/motion.js'
import { scrollToSection } from '../../utils/scroll.js'

// A real mouse that can hover; touch screens have no pointer to follow.
function canTrackPointer() {
  return !prefersReducedMotion() && (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false)
}

/** One band member on stage, linking to the detail page. */
function BandMember({ character, className = '' }) {
  if (!character) return <div aria-hidden="true" className={`aspect-square ${className}`} />
  return (
    <Link
      to={`/animatronics/${character.id}`}
      className={`group block rounded focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none ${className}`}
    >
      <ApiImage
        path={character.img}
        alt={character.displayName}
        aspect="square"
        imgClassName="motion-safe:group-hover:-translate-y-1 drop-shadow-[0_10px_12px_rgb(0_0_0/0.8)]"
      />
    </Link>
  )
}

/**
 * @param {{
 *   title: string,        // first line of the heading
 *   subtitle: string,     // second, smaller line
 *   band: { freddy?: object, bonnie?: object, chica?: object, foxy?: object },
 * }} props
 */
function HomeHero({ title, subtitle, band }) {
  const heroRef = useRef(null)
  const [tracking] = useState(canTrackPointer)

  function handlePointerMove(event) {
    if (!tracking || event.pointerType !== 'mouse') return
    const box = heroRef.current.getBoundingClientRect()
    heroRef.current.style.setProperty('--beam-x', `${event.clientX - box.left}px`)
    heroRef.current.style.setProperty('--beam-y', `${event.clientY - box.top}px`)
  }

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      aria-labelledby="home-title"
      // Inline style only for the two computed CSS variables (start: on the band).
      style={{ '--beam-x': '50%', '--beam-y': '72%' }}
      className="relative overflow-hidden rounded border border-stage-700 bg-stage-950 bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,rgb(246_185_59/0.16),transparent_70%)]"
    >
      {/* Heading and buttons: above the dark layer, never hidden by the beam */}
      <div className="relative z-20 px-5 pt-10 text-center sm:px-10 sm:pt-14">
        <h1 id="home-title" className="font-display leading-none">
          <span className="block animate-flicker text-5xl text-spotlight sm:text-7xl">{title}</span>
          <span className="mt-2 block text-2xl text-stone-200 sm:text-4xl">{subtitle}</span>
        </h1>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/animatronics" className={BUTTON_SOLID}>
            Meet the Animatronics
          </Link>
          <a href="#lore" onClick={(event) => scrollToSection(event, 'lore')} className={BUTTON_MONITOR}>
            Uncover the Lore
          </a>
          <Link to="/timeline" className={BUTTON_QUIET}>
            Explore the Timeline
          </Link>
        </div>
      </div>

      {/* The stage */}
      <div className="relative mt-8 h-56 sm:h-80">
        {/* Band, leaving room on the right for the curtain */}
        <div className="absolute inset-x-0 bottom-10 flex items-end justify-center gap-1 pr-14 pl-2 sm:bottom-14 sm:gap-6 sm:pr-32">
          <BandMember character={band.bonnie} className="w-24 sm:w-44" />
          <BandMember character={band.freddy} className="w-28 sm:w-52" />
          <BandMember character={band.chica} className="w-24 sm:w-44" />
        </div>

        {/* Foxy, half hidden behind the curtain */}
        <div className="absolute right-3 bottom-12 sm:right-10 sm:bottom-16">
          <BandMember character={band.foxy} className="w-20 sm:w-36" />
        </div>

        {/* Pirate Cove curtain: red folds made from a repeating gradient */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 bottom-0 w-12 bg-[repeating-linear-gradient(90deg,#4a0b0b_0px,#8f1d1d_10px,#5c0f0f_20px)] shadow-[-10px_0_24px_rgb(0_0_0/0.7)] sm:w-28"
        >
          <span className="absolute top-3 right-full mr-1 hidden rotate-[-4deg] rounded-sm bg-stage-800 px-2 py-0.5 font-display text-sm text-stone-300 sm:block">
            PIRATE COVE
          </span>
        </div>

        {/* Stage edge and the checkered floor */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-8 h-2 bg-stage-700 sm:bottom-12" />
        <div aria-hidden="true" className="checkered-floor absolute inset-x-0 bottom-0 h-8 bg-stage-900 sm:h-12" />
      </div>

      {/* Darkness with a flashlight hole that follows the mouse (desktop only) */}
      {tracking && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-black/[0.92] [-webkit-mask-image:radial-gradient(circle_200px_at_var(--beam-x)_var(--beam-y),transparent_35%,black_100%)] [mask-image:radial-gradient(circle_200px_at_var(--beam-x)_var(--beam-y),transparent_35%,black_100%)]"
        />
      )}
      <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0 z-10" />
    </section>
  )
}

export default HomeHero
