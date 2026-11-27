// The "personnel file" of an animatronic clicked in the office: the API image
// in a camera frame, the main facts, its defense and the wiki summary (or the
// dossier fallback), plus a link to the full detail page.
// Only the summary is fetched here; everything else comes in through props.
import { Link } from 'react-router-dom'
import { getCharacterBio } from '../../services/api.js'
import { useFetch } from '../../hooks/useFetch.js'
import { getGameForCharacter, getWikiTitle } from '../../utils/mainCast.js'
import { getDefenseForCharacter } from '../../utils/defenses.js'
import { buildDossier } from '../../utils/characterDossier.js'
import { formatYear, UNKNOWN } from '../../utils/normalize.js'
import ApiImage from '../common/ApiImage.jsx'
import BiographyPanel from '../common/BiographyPanel.jsx'
import Tag from '../common/Tag.jsx'
import { BUTTON_PIXEL } from '../common/buttonStyles.js'

/** One "label: value" row of the file. */
function FileRow({ label, children }) {
  return (
    <>
      <dt className="font-pixel text-[10px] leading-6 text-stone-500">{label}</dt>
      <dd className="text-stone-200">{children}</dd>
    </>
  )
}

/**
 * @param {{
 *   character: { id: number, name: string, displayName: string, img: string, type: string, animal: string, year: number | string },
 *   onNavigate: () => void,   // closes the modal before the page changes
 * }} props
 */
function CharacterFileModal({ character, onNavigate }) {
  const wikiTitle = getWikiTitle(character)
  // Never an error for a summary: a failed request simply shows the dossier.
  const bioRequest = useFetch((signal) => getCharacterBio(wikiTitle, { signal }), [wikiTitle])
  const game = getGameForCharacter(character.name)
  const defense = getDefenseForCharacter(character)

  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-[12rem_minmax(0,1fr)]">
        {/* Camera frame around the API image */}
        <div className="relative mx-auto w-44 overflow-hidden border-2 border-stage-600 bg-stage-950 sm:w-full">
          <ApiImage path={character.img} alt={character.displayName} aspect="portrait" fit="cover" />
          <div aria-hidden="true" className="scanlines pointer-events-none absolute inset-0" />
          <p className="absolute top-2 left-2 font-display text-lg leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
            FILE {String(character.id).padStart(3, '0')}
          </p>
          <p className="absolute top-2 right-2 flex items-center gap-1 font-display text-lg leading-none text-stone-100 [text-shadow:0_1px_2px_rgb(0_0_0)]">
            <span aria-hidden="true" className="inline-block size-2 animate-blink rounded-full bg-alarm" />
            REC
          </p>
        </div>

        <div className="min-w-0">
          <h3 className="font-display text-4xl leading-none text-spotlight">{character.displayName}</h3>
          {character.displayName !== character.name && (
            <p className="mt-1 font-display text-lg leading-none text-stone-400">a.k.a. {character.name}</p>
          )}

          <dl className="mt-4 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            <FileRow label="GAME">{game ?? UNKNOWN}</FileRow>
            <FileRow label="TYPE">
              <Tag variant="monitor">{character.type}</Tag>
            </FileRow>
            <FileRow label="ANIMAL">
              <Tag>{character.animal}</Tag>
            </FileRow>
            <FileRow label="YEAR">{formatYear(character.year)}</FileRow>
          </dl>

          {/* Which defense works against this character (mask, flashlight or music box) */}
          <div className="mt-4 border border-dashed border-stage-600 p-3">
            <p className="font-pixel text-[10px] leading-relaxed text-monitor">DEFENSE: {defense.label.toUpperCase()}</p>
            <p className="mt-1 text-sm text-stone-300">{defense.description}</p>
          </div>
        </div>
      </div>

      <BiographyPanel
        heading="SUMMARY"
        loading={bioRequest.loading}
        bio={bioRequest.error ? null : bioRequest.data}
        requestedTitle={wikiTitle}
        fallbackText={buildDossier(character, game)}
      />

      <div className="mt-5 flex justify-end">
        <Link to={`/animatronics/${character.id}`} onClick={onNavigate} className={`${BUTTON_PIXEL} border-spotlight text-spotlight`}>
          Open full file
        </Link>
      </div>
    </div>
  )
}

export default CharacterFileModal
