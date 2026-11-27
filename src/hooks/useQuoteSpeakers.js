// useQuoteSpeakers: who has at least one quote in the API, as a Set, for the
// cassette badge and the "Has recorded messages" filter.
// Used by the Animatronics list and the related sections on the detail page.
import { useMemo } from 'react'
import { getAllQuotes } from '../services/api.js'
import { buildSpeakerSet } from '../utils/characterFilters.js'
import { useFetch } from './useFetch.js'

/**
 * @returns {Set<string> | null} Lowercased speaker names, or null while loading
 *   or when the quotes could not be loaded (then: no badges, no filter).
 */
export function useQuoteSpeakers() {
  const { data } = useFetch((signal) => getAllQuotes({ signal }), [])
  return useMemo(() => (data ? buildSpeakerSet(data) : null), [data])
}
