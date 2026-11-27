// Large "monitor" link cards to the main sections (Animatronics, Locations,
// Books, Minigame), each with its camera label from cameras.js, an image from
// the API and a live count. The whole card is one link.
import { Link } from 'react-router-dom'
import ApiImage from '../common/ApiImage.jsx'

/**
 * @param {{
 *   monitors: Array<{
 *     camera: { id: string, path: string, label: string, feedName: string },
 *     description: string,
 *     image?: { path: string, alt: string, fit?: 'contain' | 'cover', silhouette?: boolean },
 *     count?: string,   // e.g. "53 animatronics"; hidden when missing
 *   }>,
 * }} props
 */
function SectionMonitors({ monitors }) {
  return (
    <section aria-labelledby="monitors-title">
      <h2 id="monitors-title" className="mb-4 font-display text-3xl leading-none text-stone-100">
        Security monitors
      </h2>
      <ul className="grid gap-5 sm:grid-cols-2">
        {monitors.map(({ camera, description, image, count }) => (
          <li key={camera.id} className="flex">
            <Link
              to={camera.path}
              className="group flex w-full flex-col overflow-hidden rounded border-2 border-stage-600 bg-stage-900 transition-[border-color,box-shadow] hover:border-monitor hover:shadow-[0_0_22px_rgb(91_240_138/0.2)] focus-visible:border-monitor focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
            >
              <div className="relative aspect-video overflow-hidden bg-stage-950 bg-[radial-gradient(ellipse_at_50%_0%,rgb(246_185_59/0.18),transparent_65%)]">
                {image && (
                  <ApiImage
                    path={image.path}
                    alt={image.alt}
                    aspect="none"
                    fit={image.fit ?? 'contain'}
                    className="size-full"
                    imgClassName={`${image.fit === 'cover' ? '' : 'p-3'} ${
                      image.silhouette ? 'brightness-0 drop-shadow-[0_0_10px_rgb(246_185_59/0.35)]' : ''
                    } motion-safe:group-hover:scale-105`}
                  />
                )}
                <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
                <p className="absolute top-2 left-2 font-display text-xl leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
                  CAM {camera.id} · {camera.feedName}
                </p>
                <p className="absolute top-2 right-2 flex items-center gap-1 font-display text-lg leading-none text-stone-100">
                  <span aria-hidden="true" className="inline-block size-2 animate-blink rounded-full bg-alarm" />
                  REC
                </p>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-4">
                <h3 className="font-display text-3xl leading-none text-spotlight group-hover:text-monitor">{camera.label}</h3>
                <p className="text-sm text-stone-300">{description}</p>
                {count && <p className="mt-auto pt-2 font-display text-lg leading-none text-monitor">{count}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default SectionMonitors
