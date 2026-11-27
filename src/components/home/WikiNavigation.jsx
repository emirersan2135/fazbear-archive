// "Wiki navigation": three monitor-style link cards after the lore section.
// The card title is a "stretched link" (its ::after covers the whole card), so
// the whole card is clickable while the small tag links inside stay separate
// links. That way no link is ever nested inside another link.
import { Link } from 'react-router-dom'
import Tag from '../common/Tag.jsx'
import { scrollToSection } from '../../utils/scroll.js'

const STRETCHED_LINK =
  'after:absolute after:inset-0 after:content-[""] focus-visible:outline-none after:rounded'

/**
 * @param {{
 *   items: Array<{ title: string, description: string, to?: string, href?: string,
 *                  tags?: Array<{ label: string, to: string }> }>,
 * }} props
 */
function WikiNavigation({ items }) {
  return (
    <nav aria-labelledby="wiki-nav-title">
      <h2 id="wiki-nav-title" className="mb-4 font-display text-3xl leading-none text-stone-100">
        Wiki navigation
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="relative rounded border-2 border-stage-600 bg-stage-900 p-5 transition-colors focus-within:border-monitor hover:border-monitor"
          >
            <h3 className="font-display text-2xl leading-none text-monitor">
              {item.to ? (
                <Link to={item.to} className={STRETCHED_LINK}>
                  {item.title}
                </Link>
              ) : (
                <a
                  href={item.href}
                  onClick={(event) => scrollToSection(event, item.href.slice(1))}
                  className={STRETCHED_LINK}
                >
                  {item.title}
                </a>
              )}
            </h3>
            <p className="mt-2 text-sm text-stone-300">{item.description}</p>
            {item.tags && (
              // relative z-10: above the stretched link, so the tags get their own clicks.
              <div className="relative z-10 mt-3 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <Tag key={tag.label} to={tag.to} variant="monitor">
                    {tag.label}
                  </Tag>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default WikiNavigation
