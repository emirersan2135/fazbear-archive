// Site footer: data source credits, fan disclaimer, course info and quick links.
import { Link } from 'react-router-dom'
import { CAMERAS } from '../../utils/cameras.js'

const EXTERNAL_LINK_CLASS =
  'text-spotlight underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none rounded'

function Footer() {
  return (
    <footer className="border-t border-stage-700 bg-stage-900/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-stone-400 sm:px-6 md:grid-cols-3">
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
          <p>Unofficial fan project. Five Nights at Freddy&apos;s © Scott Cawthon.</p>
        </div>

        {/* Quick links, generated from the camera config */}
        <nav aria-label="Footer">
          <p className="mb-2 font-display text-xl leading-none text-monitor">Cameras</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
            {CAMERAS.map((camera) => (
              <li key={camera.id}>
                <Link
                  to={camera.path}
                  className="rounded hover:text-stone-100 focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
                >
                  <span className="font-display text-stone-500">CAM {camera.id}</span> {camera.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Course info */}
        <div className="space-y-1 md:text-right">
          <p className="text-stone-300">SE 3355 Web Programming · Midterm Project</p>
          <p>Built with React &amp; Tailwind CSS</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
