// Generic card used by all three card types (CharacterCard, LocationCard,
// BookCard). The wrappers only map their data to these props, so the layout,
// hover effects and favorite button exist in one place.
import { Link } from 'react-router-dom'
import ApiImage from '../common/ApiImage.jsx'
import FavoriteButton from '../common/FavoriteButton.jsx'
import Tag from '../common/Tag.jsx'

// Image settings per variant.
const IMAGE_PROPS = {
  // Character renders have transparent backgrounds: show the whole figure.
  portrait: { aspect: 'square', fit: 'contain' },
  // Location screenshots: a wide CCTV frame.
  feed: { aspect: 'video', fit: 'cover', withScanlines: true },
  // Book covers: book shape, filled.
  cover: { aspect: 'cover', fit: 'cover' },
}

const IMAGE_BOX_CLASSES = {
  // Dark stage with a yellow spotlight from above.
  portrait: 'bg-stage-950 bg-[radial-gradient(ellipse_at_50%_0%,rgb(246_185_59/0.22),transparent_65%)]',
  feed: 'bg-stage-950',
  // A small 3D turn on hover, like pulling a book off the shelf (motion-safe only).
  cover:
    'm-3 mb-0 origin-left rounded-r-sm bg-stage-800 shadow-[4px_6px_0_rgb(0_0_0/0.55)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:[transform:perspective(700px)_rotateY(-14deg)] motion-safe:group-focus-within:[transform:perspective(700px)_rotateY(-14deg)]',
}

// Feed images start a bit grey (old camera) and get their colors on hover.
const IMAGE_EXTRA_CLASSES = {
  portrait: '',
  feed: 'grayscale-[45%] group-hover:grayscale-0 group-focus-within:grayscale-0',
  cover: '',
}

// Where the favorite star sits. On feeds the top-right corner shows "REC".
const FAVORITE_POSITION = {
  portrait: 'top-2 right-2',
  feed: 'top-10 right-2',
  cover: 'top-5 right-5',
}

/**
 * @param {{
 *   to: string,
 *   imagePath: string,
 *   imageAlt: string,
 *   title: string,
 *   subtitle?: string,
 *   tags?: Array<{ label: string, variant?: string }>,
 *   favoriteItem?: { kind: string, id: number, name: string, subtitle?: string, img?: string },
 *   variant?: 'portrait' | 'feed' | 'cover',
 *   camLabel?: string,   // feed variant: "CAM 07"
 *   aka?: string,        // other name, shown small under the title ("a.k.a. RWQFSFASXC")
 *   badge?: import('react').ReactNode, // small icon in the image's top-left corner
 * }} props
 */
function EntityCard({
  to,
  imagePath,
  imageAlt,
  title,
  subtitle,
  tags = [],
  favoriteItem,
  variant = 'portrait',
  camLabel,
  aka,
  badge,
}) {
  return (
    // The favorite button is a SIBLING of the link (not inside it), so there is
    // never a button nested in a link. `relative` positions it over the image.
    <article className="group relative flex w-full motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-safe:focus-within:-translate-y-1">
      <Link
        to={to}
        className="flex w-full flex-col overflow-hidden rounded border border-stage-700 bg-stage-900 transition-[border-color,box-shadow] duration-200 group-hover:border-monitor/70 group-hover:shadow-[0_0_18px_rgb(91_240_138/0.18)] focus-visible:border-monitor focus-visible:ring-2 focus-visible:ring-monitor focus-visible:outline-none"
      >
        <div className={`relative overflow-hidden ${IMAGE_BOX_CLASSES[variant] ?? ''}`}>
          <ApiImage
            path={imagePath}
            alt={imageAlt}
            {...(IMAGE_PROPS[variant] ?? IMAGE_PROPS.portrait)}
            imgClassName={`motion-safe:group-hover:scale-105 ${
              IMAGE_EXTRA_CLASSES[variant] ?? ''
            }`}
          />

          {badge && <div className="absolute top-2 left-2">{badge}</div>}

          {variant === 'feed' && (
            <>
              {camLabel && (
                <span className="absolute top-2 left-2 font-display text-xl leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
                  {camLabel}
                </span>
              )}
              <span className="absolute top-2 right-2 flex items-center gap-1 font-display text-lg leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
                <span aria-hidden="true" className="inline-block size-2 animate-blink rounded-full bg-alarm" />
                REC
              </span>
            </>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3">
          {/* hyphens-auto + break-words: one long name ("Springbonnie") never sticks out of a narrow phone card */}
          <h3 className="line-clamp-2 font-semibold break-words hyphens-auto text-stone-100 group-hover:text-monitor">{title}</h3>
          {aka && <p className="truncate font-display text-base leading-none text-stone-500">a.k.a. {aka}</p>}
          {subtitle && <p className="line-clamp-2 text-sm break-words hyphens-auto text-stone-400">{subtitle}</p>}
          {tags.length > 0 && (
            // Plain labels here: the whole card is already a link, and a link
            // inside a link is invalid HTML. The detail page shows clickable tags.
            <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {tags.map((tag, index) => (
                // Index in the key: two tags can have the same text (e.g. "Unknown").
                <Tag key={`${index}-${tag.label}`} variant={tag.variant}>
                  {tag.label}
                </Tag>
              ))}
            </div>
          )}
        </div>
      </Link>

      {favoriteItem && (
        <div className={`absolute ${FAVORITE_POSITION[variant] ?? FAVORITE_POSITION.portrait}`}>
          <FavoriteButton item={favoriteItem} size="sm" />
        </div>
      )}
    </article>
  )
}

export default EntityCard
