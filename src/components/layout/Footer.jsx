// Site footer: data source credits, fan disclaimer and the camera quick links.
// Two columns on desktop (credits left, cameras right), stacked on phones.
import { Link } from 'react-router-dom'
import { CAMERAS } from '../../utils/cameras.js'

const EXTERNAL_LINK_CLASS =
  'text-spotlight underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none rounded'

function Footer() {
  return (
    <footer className="border-t border-stage-700 bg-stage-900/80 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-base text-stone-400 pointer-fine:lg:text-sm sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16">
        {/* About / credits */}
        <div className="space-y-2">
          <p className="font-display text-2xl leading-none text-spotlight">Fazbear Archive</p>
          <p>
            Data from the unofficial FNaF API:{' '}
            <a href="https://fnaf-api.pages.dev/" target="_blank" rel="noopener noreferrer" className={EXTERNAL_LINK_CLASS}>
              API docs
            </a>{' '}
            ·{' '}
            <a
              href="https://github.com/emilia-gomes2008/fnaf-api"
              target="_blank"
              rel="noopener noreferrer"
              className={EXTERNAL_LINK_CLASS}
            >
              GitHub
            </a>
          </p>
          <p>
            Character, book and location summaries:{' '}
            <a
              href="https://fivenightsatfreddys.fandom.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={EXTERNAL_LINK_CLASS}
            >
              Five Nights at Freddy&apos;s Wiki (Fandom)
            </a>
            , CC BY-SA.
          </p>
          <p>Unofficial fan project. Five Nights at Freddy&apos;s © Scott Cawthon.</p>
        </div>

        {/* Quick links, generated from the camera config */}
        <nav aria-label="Footer" className="md:justify-self-end">
          <p className="mb-2 font-display text-xl leading-none text-monitor">Cameras</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 pointer-coarse:gap-y-0">
            {CAMERAS.map((camera) => (
              <li key={camera.id}>
                <Link
                  to={camera.path}
                  className="rounded hover:text-stone-100 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center pointer-coarse:gap-1 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
                >
                  <span className="font-display text-stone-500">CAM {camera.id}</span> {camera.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
