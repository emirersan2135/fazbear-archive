// Shared Tailwind class strings for the site's buttons and button-like links,
// so every page uses the same look without copying long class lists.

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded border-2 px-4 font-display text-xl leading-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-stage-950 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40'

/** Yellow outline (main actions: "Random", "Clear filters"...). */
export const BUTTON_SPOTLIGHT = `${BASE} border-spotlight text-spotlight hover:bg-spotlight hover:text-stage-950 focus-visible:ring-spotlight`

/** Green outline (monitor style). */
export const BUTTON_MONITOR = `${BASE} border-monitor text-monitor hover:bg-monitor hover:text-stage-950 focus-visible:ring-monitor`

/** Filled yellow (the most important call to action). */
export const BUTTON_SOLID = `${BASE} border-spotlight bg-spotlight text-stage-950 hover:brightness-110 focus-visible:ring-spotlight`

/** Quiet grey outline (secondary actions: "Cancel", "Decline"...). */
export const BUTTON_QUIET = `${BASE} border-stage-600 text-stone-300 hover:border-stone-400 hover:text-stone-100 focus-visible:ring-monitor`

/** 8-bit button for the narrative UI (dialogs, office, phone call). */
export const BUTTON_PIXEL =
  'inline-flex min-h-11 items-center justify-center gap-2 border-2 border-stone-100 bg-black px-3 font-pixel text-[10px] leading-none text-stone-100 uppercase hover:bg-stone-100 hover:text-black focus-visible:ring-2 focus-visible:ring-monitor focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs'

/** Red outline (destructive actions: "Yes, clear"). */
export const BUTTON_ALARM = `${BASE} border-alarm text-alarm hover:bg-alarm hover:text-stage-950 focus-visible:ring-alarm`
