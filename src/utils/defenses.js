// Which "defense" detail a character gets on its detail page, plus the texts.
//
// A note from me: in FNaF 2 the office has no doors. Instead you put on an
// empty Freddy Fazbear head, the mask, and most animatronics are fooled and
// leave. Foxy is not fooled by the mask: you keep him away by flashing the
// flashlight at him in the hallway. The Puppet is different again: you have to
// keep winding a music box at the Prize Corner, or it comes for you. I added
// one small, harmless version of each, so every character page shows how you
// would "survive" that character in the game. No score, no timer, no fail state.
// The mask view and the "Wind Up Music Box" control are drawn by me with SVG and
// Tailwind to look like the game, instead of using screenshots of it.

export const DEFENSES = {
  mask: {
    id: 'mask',
    toolName: 'the mask',
    label: 'Put on the mask',
    ariaLabel: 'Put on the Freddy mask',
    description: 'Most animatronics are fooled by an empty Freddy head.',
    captions: { start: 'You put on the mask…', end: 'It walked away.' },
  },
  flashlight: {
    id: 'flashlight',
    toolName: 'the flashlight',
    label: 'Flash the light',
    ariaLabel: 'Flash the flashlight down the hall',
    description: 'Foxy is not fooled by the mask. Keep the light on him.',
    captions: { start: 'You flash the light down the hall…', end: 'Foxy backs away.' },
  },
  musicBox: {
    id: 'musicBox',
    toolName: 'the music box',
    label: 'Wind the music box',
    ariaLabel: 'Wind up the music box (press and hold)',
    description: 'Keep the music box wound and the Puppet stays calm.',
    captions: { start: 'Winding the music box…', end: 'The Puppet calms down.' },
  },
}

/**
 * mask (default), flashlight for Foxy and every Foxy variant, musicBox for the Puppet.
 *
 * @param {{ name: string }} character
 */
export function getDefenseForCharacter(character) {
  const name = String(character?.name ?? '').trim().toLowerCase()
  if (name.includes('foxy')) return DEFENSES.flashlight
  if (name === 'puppet') return DEFENSES.musicBox
  return DEFENSES.mask
}
