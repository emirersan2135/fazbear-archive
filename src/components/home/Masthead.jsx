// Newspaper masthead (name + edition line), shared by the lore clippings and
// the classifieds page in the office.
import { TYPEWRITER } from './newspaperStyles.js'

/** The masthead shared by the clippings and the classifieds page. */
function Masthead({ line }) {
  return (
    <header className="border-b-4 border-double border-stone-900 pb-2 text-center">
      <p className="font-serif text-3xl font-black tracking-tight sm:text-5xl">The Nightly Record</p>
      <p className={`mt-1 border-t border-stone-900 pt-1 text-[11px] tracking-widest uppercase sm:text-xs ${TYPEWRITER}`}>
        {line}
      </p>
    </header>
  )
}

export default Masthead
