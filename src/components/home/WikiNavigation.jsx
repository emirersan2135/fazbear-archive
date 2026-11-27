// "Wiki navigation": three link cards (inside the employee handbook).
// The card title is a "stretched link" (its ::after covers the whole card), so
// the whole card is clickable while the small tag links inside stay separate
// links. That way no link is ever nested inside another link.
import { Link } from 'react-router-dom'
import Tag from '../common/Tag.jsx'

const STRETCHED = 'after:absolute after:inset-0 after:content-[""] focus-visible:outline-none'

/**
 * @param {{
 *   items: Array<{ title: string, description: string, to?: string, action?: 'lore',
 *                  tags?: Array<{ label: string, to: string }> }>,
 *   onLore: () => void,   // for items with action "lore" (opens the first newspaper clipping)
 * }} props
 */
function WikiNavigation({ items, onLore }) {
  return (
    <nav aria-labelledby="wiki-nav-title">
      <h2 id="wiki-nav-title" className="mb-4 font-pixel text-xs leading-none text-monitor sm:text-sm">
        Wiki navigation
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="relative border-2 border-stone-100 bg-black p-4 transition-colors focus-within:border-monitor hover:border-monitor"
          >
            <h3 className="font-pixel text-[11px] leading-relaxed text-spotlight uppercase">
              {item.to ? (
                <Link to={item.to} className={STRETCHED}>
                  {item.title}
                </Link>
              ) : (
                <button type="button" onClick={onLore} className={`text-left uppercase ${STRETCHED}`}>
                  {item.title}
                </button>
              )}
            </h3>
            <p className="mt-2 font-display text-xl leading-tight text-stone-300">{item.description}</p>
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
