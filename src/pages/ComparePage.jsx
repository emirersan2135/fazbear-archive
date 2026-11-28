// /compare: two Main Cast animatronics side by side. The two picks live in the
// URL (?a=<id>&b=<id>), so a comparison can be refreshed, shared and opened
// from the character detail page (?a=<id>).
import { useMemo, useId } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getAllCharacters, getAllQuotes } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import { sample } from '../utils/random.js'
import { EXAMPLE_PAIRS, buildComparison, sharedTraits } from '../utils/compare.js'
import { useFetch } from '../hooks/useFetch.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import PageHeader from '../components/common/PageHeader.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import Dropdown from '../components/common/Dropdown.jsx'
import ApiImage from '../components/common/ApiImage.jsx'
import ColorSwatches from '../components/common/ColorSwatches.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { BUTTON_QUIET, BUTTON_SPOTLIGHT } from '../components/common/buttonStyles.js'

/** One picker: a label and a themed Dropdown of the Main Cast. */
function Picker({ label, value, options, onChange }) {
  const labelId = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span id={labelId} className="font-display text-base leading-none text-stone-400">
        {label}
      </span>
      <Dropdown labelId={labelId} value={value} onChange={onChange} options={options} />
    </div>
  )
}

/** The character in a camera frame, with its name and a link to its page. */
function CharacterColumn({ character, cam }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative w-40 overflow-hidden border-2 border-stage-600 bg-stage-950 sm:w-48">
        <ApiImage path={character.img} alt={character.displayName} aspect="portrait" fit="cover" />
        <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
        <p className="absolute top-2 left-2 font-display text-lg leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">{cam}</p>
      </div>
      <Link
        to={`/animatronics/${character.id}`}
        className="touch-target relative rounded font-display text-3xl leading-none text-spotlight hover:underline focus-visible:ring-2 focus-visible:ring-spotlight focus-visible:outline-none"
      >
        {character.displayName}
      </Link>
      {character.displayName !== character.name && <p className="font-display text-lg leading-none text-stone-400">a.k.a. {character.name}</p>}
    </div>
  )
}

/** A value in the table: color swatches, a count, or text. */
function Value({ row, value }) {
  if (row.kind === 'colors') return <ColorSwatches colors={value} />
  if (value === null) return <span className="text-stone-500">…</span>
  return <span>{String(value)}</span>
}

function ComparePage() {
  useDocumentTitle('Compare')
  const [searchParams, setSearchParams] = useSearchParams()
  const castRequest = useFetch((signal) => getAllCharacters({ signal }).then(pickMainCast), [])
  // Optional: if the quotes fail, the "Recorded messages" row just shows "…".
  const quotesRequest = useFetch((signal) => getAllQuotes({ signal }), [])
  const cast = useMemo(() => castRequest.data ?? [], [castRequest.data])

  const idA = searchParams.get('a') ?? ''
  const idB = searchParams.get('b') ?? ''
  const a = cast.find((character) => String(character.id) === idA)
  const b = cast.find((character) => String(character.id) === idB)

  // Both picks change in ONE URL update (two separate updates could overwrite each other).
  function setPair(nextA, nextB) {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        for (const [key, value] of [['a', nextA], ['b', nextB]]) {
          if (value) params.set(key, value)
          else params.delete(key)
        }
        return params
      },
      { replace: true },
    )
  }

  function randomPair() {
    const [first, second] = sample(cast, 2)
    if (first && second) setPair(String(first.id), String(second.id))
  }

  const options = [{ value: '', label: 'Choose an animatronic' }, ...cast.map((character) => ({ value: String(character.id), label: character.displayName }))]
  const rows = a && b ? buildComparison(a, b, quotesRequest.data ?? null) : []
  const byName = new Map(cast.map((character) => [character.name, character]))
  const examples = EXAMPLE_PAIRS.map(([first, second]) => [byName.get(first), byName.get(second)])
    .filter(([first, second]) => first && second)
    .slice(0, 3)

  return (
    <>
      <PageHeader title="Compare" description="Two animatronics side by side: game, type, animal, year, colors and more.">
        <button type="button" onClick={randomPair} disabled={cast.length < 2} className={BUTTON_SPOTLIGHT}>
          Random pair
        </button>
      </PageHeader>

      <AsyncContent loading={castRequest.loading} error={castRequest.error} onRetry={castRequest.retry}>
        <div className="grid items-end gap-3 rounded border border-stage-700 bg-stage-900/80 p-3 sm:grid-cols-[1fr_auto_1fr] sm:p-4">
          <Picker label="Left" value={a ? idA : ''} options={options} onChange={(value) => setPair(value, idB)} />
          <button type="button" onClick={() => setPair(idB, idA)} disabled={!idA && !idB} className={BUTTON_QUIET}>
            ⇄ Swap
          </button>
          <Picker label="Right" value={b ? idB : ''} options={options} onChange={(value) => setPair(idA, value)} />
        </div>

        {a && b ? (
          <section aria-label="Comparison" className="mt-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <CharacterColumn character={a} cam="CAM A" />
              <CharacterColumn character={b} cam="CAM B" />
            </div>

            <p className="mt-6 border-l-4 border-monitor bg-stage-900 p-3 font-display text-xl leading-snug text-stone-200">
              <span className="text-monitor">Shared traits: </span>
              {sharedTraits(a, b, rows)}
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-0 border-collapse text-left text-sm sm:text-base">
                <caption className="sr-only">
                  {a.displayName} compared with {b.displayName}
                </caption>
                <thead>
                  <tr className="border-b border-stage-600 font-display text-lg text-stone-400">
                    <th scope="col" className="py-2 pr-2 font-normal">Trait</th>
                    <th scope="col" className="px-2 py-2 font-normal">{a.displayName}</th>
                    <th scope="col" className="py-2 pl-2 font-normal">{b.displayName}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.key} className={`border-b border-stage-700 ${row.match ? 'bg-monitor/5' : ''}`}>
                      <th scope="row" className="py-2 pr-2 align-top font-normal text-stone-400">
                        {row.label}
                        {row.match && (
                          <span className="ml-2 inline-block border border-monitor/60 px-1 font-pixel text-[8px] text-monitor">MATCH</span>
                        )}
                      </th>
                      {/* Different values are highlighted */}
                      <td className={`px-2 py-2 align-top break-words ${row.match ? 'text-stone-200' : 'text-spotlight'}`}>
                        <Value row={row} value={row.a} />
                      </td>
                      <td className={`py-2 pl-2 align-top break-words ${row.match ? 'text-stone-200' : 'text-spotlight'}`}>
                        <Value row={row} value={row.b} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <div className="mt-6">
            <EmptyState title="Pick two animatronics" message="Choose one on the left and one on the right, or try one of these pairs:">
              <ul className="flex flex-wrap justify-center gap-2">
                {examples.map(([first, second]) => (
                  <li key={`${first.id}-${second.id}`}>
                    <Link to={`/compare?a=${first.id}&b=${second.id}`} className={BUTTON_QUIET}>
                      {first.displayName} vs {second.displayName}
                    </Link>
                  </li>
                ))}
              </ul>
            </EmptyState>
          </div>
        )}
      </AsyncContent>
    </>
  )
}

export default ComparePage
