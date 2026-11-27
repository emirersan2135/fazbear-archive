// Page title block with the current camera label ("CAM 02 · PARTS & SERVICE")
// above it. Used at the top of every page.
import { useLocation } from 'react-router-dom'
import { getCameraForPath } from '../../utils/cameras.js'

/**
 * @param {{
 *   title: string,
 *   description?: string,
 *   children?: import('react').ReactNode, // actions, e.g. a "Random" button
 * }} props
 */
function PageHeader({ title, description, children }) {
  const { pathname } = useLocation()
  const camera = getCameraForPath(pathname)

  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-display text-lg leading-none text-monitor">
          <span aria-hidden="true" className="inline-block size-2.5 animate-blink rounded-full bg-alarm" />
          CAM {camera.id} · {camera.feedName}
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none text-spotlight sm:text-6xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-stone-300">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 flex-wrap gap-2">{children}</div>}
    </header>
  )
}

export default PageHeader
