// Fallback description for a location, written from the FNaF API fields only.
// Used when the wiki has no reliable article for the location.

/**
 * "Bedroom is a location from Five Nights at Freddy's 4, monitored here as CAM 4A.
 *  It is one of 3 locations recorded for this game."
 *
 * @param {{ name: string, game: string }} location
 * @param {string} cameraId e.g. "4A"
 * @param {number} gameCount How many locations the API lists for this game (this one included).
 */
export function buildLocationDossier(location, cameraId, gameCount) {
  const sentences = [`${location.name} is a location from ${location.game}, monitored here as CAM ${cameraId}.`]
  if (gameCount > 1) sentences.push(`It is one of ${gameCount} locations recorded for this game.`)
  else sentences.push('It is the only location recorded for this game.')
  return sentences.join(' ')
}
