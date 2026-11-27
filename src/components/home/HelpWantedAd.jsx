// Closing touch of the home page: a small classified ad from an old newspaper.
//
// A note from me: the first game begins with a help-wanted ad just like this
// one, looking for a night security guard at Freddy Fazbear's Pizza. It felt
// right to end the home page with the same ad, as an invitation to start your
// own night shift on the site.
import { Link } from 'react-router-dom'

/**
 * @param {{ ad: { title: string, employer: string, position: string, hours: string, duties: string } }} props
 */
function HelpWantedAd({ ad }) {
  return (
    <section
      aria-labelledby="help-wanted-title"
      className="mx-auto max-w-md rotate-[0.6deg] border-4 border-double border-stone-800 bg-[linear-gradient(160deg,#efe3c2,#d9c79a)] p-6 text-center text-stone-900 shadow-[6px_10px_20px_rgb(0_0_0/0.6)]"
    >
      <h2 id="help-wanted-title" className="font-serif text-4xl font-black tracking-widest">
        {ad.title}
      </h2>
      <p className="mt-2 font-serif text-lg font-bold">{ad.employer}</p>
      <p className="font-serif">
        {ad.position} · {ad.hours}
      </p>
      <p className="mt-2 font-serif text-sm text-stone-700">{ad.duties}</p>
      <Link
        to="/animatronics"
        className="mt-5 inline-flex min-h-11 items-center rounded-sm border-2 border-stone-900 px-5 font-serif font-bold tracking-wide uppercase hover:bg-stone-900 hover:text-[#efe3c2] focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#e5d6ad] focus-visible:outline-none"
      >
        Start your night shift
      </Link>
    </section>
  )
}

export default HelpWantedAd
