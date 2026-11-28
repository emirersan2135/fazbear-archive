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

// 8-bit buttons for the narrative UI (dialogs, office, phone call, arcade).
// The color is part of each variant: adding e.g. "border-monitor" on top of
// another variant does NOT work, because the CSS order decides which color wins.
const PIXEL_BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 border-2 bg-black px-3 font-pixel text-[10px] leading-none uppercase focus-visible:ring-2 focus-visible:ring-monitor focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs'

/** 8-bit button, white (default). */
export const BUTTON_PIXEL = `${PIXEL_BASE} border-stone-100 text-stone-100 hover:bg-stone-100 hover:text-black`

/** 8-bit button, green ("Answer", "Play again", a correct answer). */
export const BUTTON_PIXEL_GO = `${PIXEL_BASE} border-monitor text-monitor hover:bg-monitor hover:text-black`

/** 8-bit button, yellow ("Open full file", "Next round"). */
export const BUTTON_PIXEL_GOLD = `${PIXEL_BASE} border-spotlight text-spotlight hover:bg-spotlight hover:text-black`

/** 8-bit button, red (a wrong answer). */
export const BUTTON_PIXEL_ALARM = `${PIXEL_BASE} border-alarm text-alarm hover:bg-alarm hover:text-black`

/** Red outline (destructive actions: "Yes, clear"). */
export const BUTTON_ALARM = `${BASE} border-alarm text-alarm hover:bg-alarm hover:text-stage-950 focus-visible:ring-alarm`

// Compact 8-bit buttons for the home page title row and the hint row: all the
// same height and font size, one filled primary and a calm outlined secondary.
const PIXEL_COMPACT =
  'inline-flex min-h-10 items-center justify-center border-2 px-4 font-pixel text-[9px] leading-none uppercase transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 sm:text-[10px]'

/** Filled yellow 8-bit button (the main call to action on the home page). */
export const BUTTON_PIXEL_PRIMARY = `${PIXEL_COMPACT} border-spotlight bg-spotlight text-stage-950 hover:brightness-110 focus-visible:ring-spotlight`

/** Outlined 8-bit button (secondary actions and the hint buttons). */
export const BUTTON_PIXEL_SECONDARY = `${PIXEL_COMPACT} border-stage-600 bg-black text-stone-200 hover:border-stone-100 hover:text-stone-50 focus-visible:ring-monitor`
