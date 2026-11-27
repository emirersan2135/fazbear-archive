// The ONLY file in the project that calls fetch.
// Every component and hook gets its data through the functions exported here,
// so timeouts, fallback servers, caching and normalizing are handled in one place.

import {
  normalizeBook,
  normalizeCharacter,
  normalizeLocation,
  normalizeQuote,
} from '../utils/normalize.js'
import {
  extractIntroText,
  pickBookArticle,
  pickLocationArticle,
  shortenToSentences,
} from '../utils/wikiText.js'

/* ------------------------------------------------------------------ */
/* Configuration                                                       */
/* ------------------------------------------------------------------ */

// Public FNaF API (unofficial hobby project, single maintainer).
export const PRIMARY_API_URL = 'https://fnaf-api.gsarvente.workers.dev'

// The API sends no CORS headers (checked 27.11.2026), so a browser page on
// another origin cannot read its responses. We therefore call this same-origin
// path, and the host forwards it to PRIMARY_API_URL:
//   - development / preview: the proxy in vite.config.js
//   - production: the "/fnaf-api/:path*" rewrite in vercel.json
const PRIMARY_API_PROXY = '/fnaf-api'

// Optional: our own deployed fork, used when the primary API is down.
// Set in .env.local / Vercel as VITE_FALLBACK_API_URL. Empty = not used.
// (A fork must send CORS headers itself, or be proxied like the primary.)
const FALLBACK_API_URL = import.meta.env.VITE_FALLBACK_API_URL

// Remove trailing slashes so we can always build URLs as `${base}${path}`.
function trimTrailingSlash(url) {
  return String(url ?? '').trim().replace(/\/+$/, '')
}

// API servers to try, in order. Empty values are dropped.
// The direct PRIMARY_API_URL comes last: it only works if the API adds CORS
// headers again one day, but costs nothing while the proxy is working.
const API_BASES = [PRIMARY_API_PROXY, FALLBACK_API_URL, PRIMARY_API_URL]
  .map(trimTrailingSlash)
  .filter(Boolean)

// Original image files. They load directly with a 200 and CORS headers.
// (The worker's /images route only redirects here.)
const RAW_IMAGE_URL = 'https://raw.githubusercontent.com/emilia-gomes2008/fnaf-api/main'

// Optional extra image host (e.g. our fork), tried after raw GitHub.
const FALLBACK_IMAGE_URL = import.meta.env.VITE_FALLBACK_IMAGE_URL

// Give up on a server after 6 seconds and try the next one.
const REQUEST_TIMEOUT_MS = 6000

// Prefix for sessionStorage keys. Bump the version if the data shape changes.
const CACHE_PREFIX = 'fazbear-cache:v1:'

// Records per request when loading a full list page by page.
const PAGE_LIMIT = 100

const OFFLINE_MESSAGE = 'Failed to load data. The Fazbear archive might be offline right now.'

/* ------------------------------------------------------------------ */
/* Errors                                                              */
/* ------------------------------------------------------------------ */

// A real "this record does not exist" answer (HTTP 404).
// Pages use it to show a "not found" screen instead of a retry button.
export class NotFoundError extends Error {
  constructor(message = 'Not found.') {
    super(message)
    this.name = 'NotFoundError'
  }
}

/* ------------------------------------------------------------------ */
/* Cache: memory first, then sessionStorage                            */
/* ------------------------------------------------------------------ */

// The Map is instant but is lost on page reload. sessionStorage survives
// reloads in the same tab. Storage access is wrapped in try/catch because it
// can throw (private mode, storage full, storage disabled).
const memoryCache = new Map()

function readCache(path) {
  if (memoryCache.has(path)) return memoryCache.get(path)
  try {
    const stored = sessionStorage.getItem(CACHE_PREFIX + path)
    if (stored !== null) {
      const data = JSON.parse(stored)
      memoryCache.set(path, data) // copy into memory for faster reads next time
      return data
    }
  } catch {
    // Storage not available or broken JSON: just treat it as a cache miss.
  }
  return undefined
}

function writeCache(path, data) {
  memoryCache.set(path, data)
  try {
    sessionStorage.setItem(CACHE_PREFIX + path, JSON.stringify(data))
  } catch {
    // Storage full or unavailable: the memory cache is still enough.
  }
}

/* ------------------------------------------------------------------ */
/* Low-level fetching                                                  */
/* ------------------------------------------------------------------ */

// One request to one server, with its own timeout.
// outerSignal is the component's AbortController signal: if the component
// unmounts, this request is cancelled too.
async function fetchFromBase(baseUrl, path, outerSignal) {
  const controller = new AbortController()
  // Remember WHY we aborted, so a timeout is not mistaken for a cancelled component.
  let timedOut = false
  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  // Forward an abort from the outside to our own controller.
  const forwardAbort = () => controller.abort()
  if (outerSignal) {
    if (outerSignal.aborted) controller.abort()
    else outerSignal.addEventListener('abort', forwardAbort)
  }

  try {
    const res = await fetch(`${baseUrl}${path}`, { signal: controller.signal })
    if (res.status === 404) throw new NotFoundError()
    if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
    return await res.json()
  } catch (error) {
    // Turn our own timeout abort into a clear, normal error. An abort coming
    // from the outer signal is passed on unchanged so request() can stop.
    if (timedOut && !outerSignal?.aborted) {
      throw new Error(`Timed out after ${REQUEST_TIMEOUT_MS} ms`, { cause: error })
    }
    throw error
  } finally {
    // Always clean up, whether the request succeeded, failed or was aborted.
    clearTimeout(timeoutId)
    outerSignal?.removeEventListener('abort', forwardAbort)
  }
}

// Index of the server that answered last. The next request starts there, so
// if the primary is down we don't wait 6 seconds for it on every request.
let preferredBaseIndex = 0

// The single entry point used by all endpoint functions below.
async function request(path, { signal, useCache = true } = {}) {
  if (useCache) {
    const cached = readCache(path)
    if (cached !== undefined) return cached
  }

  let lastError = null

  for (let attempt = 0; attempt < API_BASES.length; attempt++) {
    const index = (preferredBaseIndex + attempt) % API_BASES.length
    try {
      const data = await fetchFromBase(API_BASES[index], path, signal)
      preferredBaseIndex = index
      if (useCache) writeCache(path, data)
      return data
    } catch (error) {
      // The component was closed (e.g. StrictMode's first effect run): this is
      // not a failure. Stop right away and pass the abort up unchanged.
      if (signal?.aborted) throw error
      // A real 404 is an answer, not an outage. Don't ask the fallback.
      if (error instanceof NotFoundError) throw error

      // Development only: show the real reason (CORS, timeout, 5xx...) in the
      // console. Users only ever see the friendly message below.
      if (import.meta.env.DEV) {
        console.error(`[api] Request failed: ${API_BASES[index]}${path}`, error)
      }
      lastError = error
      // Timeout, network/CORS error or 5xx: try the next server.
    }
  }

  // `cause` keeps the technical error attached for debugging.
  throw new Error(OFFLINE_MESSAGE, { cause: lastError })
}

// Loads every record of a list endpoint by paging with limit/offset.
// Today the API returns everything for a big limit, but this keeps working if
// the API ever starts capping the limit.
async function fetchAllPages(path, arrayKey, params = {}, { signal } = {}) {
  const items = []
  let offset = 0
  let total = Infinity

  while (items.length < total) {
    const page = await request(
      `${path}${buildQuery({ ...params, limit: PAGE_LIMIT, offset })}`,
      { signal },
    )
    const pageItems = Array.isArray(page?.[arrayKey]) ? page[arrayKey] : []
    // An empty page means there is nothing more (also protects against an endless loop).
    if (pageItems.length === 0) break

    items.push(...pageItems)
    offset += pageItems.length
    total = Number.isFinite(page?.total) ? page.total : items.length
  }

  return items
}

// { type: 'toy', animal: '', limit: 10 } -> "?type=toy&limit=10"
// Empty, null and undefined values are skipped.
function buildQuery(params = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || String(value).trim() === '') continue
    query.set(key, String(value).trim())
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

// Detail routes give us ids from the URL. Anything that is not a positive
// whole number can never exist, and the API would answer 400, so it counts as not found.
function toValidId(id) {
  const num = Number(id)
  if (!Number.isInteger(num) || num <= 0) throw new NotFoundError()
  return num
}

/* ------------------------------------------------------------------ */
/* Characters                                                          */
/* ------------------------------------------------------------------ */

// One page of characters, optionally filtered. Used for "load more" lists.
export async function getCharacters({ type, animal, limit = 24, offset = 0 } = {}, { signal } = {}) {
  const data = await request(`/characters${buildQuery({ type, animal, limit, offset })}`, { signal })
  const list = Array.isArray(data?.characters) ? data.characters : []
  return {
    items: list.map(normalizeCharacter),
    total: Number.isFinite(data?.total) ? data.total : list.length,
  }
}

export async function getAllCharacters({ signal } = {}) {
  const list = await fetchAllPages('/characters', 'characters', {}, { signal })
  return list.map(normalizeCharacter)
}

export async function getCharacter(id, { signal } = {}) {
  const data = await request(`/characters/${toValidId(id)}`, { signal })
  return normalizeCharacter(data)
}

// Random results must stay random, so they are never cached.
export async function getRandomCharacter({ signal } = {}) {
  const data = await request('/characters/random', { signal, useCache: false })
  return normalizeCharacter(data)
}

export async function searchCharacters(query, { signal } = {}) {
  const q = String(query ?? '').trim()
  if (!q) return []
  const data = await request(`/search${buildQuery({ q })}`, { signal })
  return Array.isArray(data?.characters) ? data.characters.map(normalizeCharacter) : []
}

// Filter options. Both endpoints return { total, <key>: [{ name, slug, count }] }.
function normalizeFilterOptions(list) {
  if (!Array.isArray(list)) return []
  return list
    .filter((item) => item && item.name)
    .map((item) => ({
      name: String(item.name),
      slug: String(item.slug ?? item.name).toLowerCase(),
      count: Number.isFinite(item.count) ? item.count : 0,
    }))
}

export async function getTypes({ signal } = {}) {
  const data = await request('/types', { signal })
  return normalizeFilterOptions(data?.types)
}

export async function getAnimals({ signal } = {}) {
  const data = await request('/animals', { signal })
  return normalizeFilterOptions(data?.animals)
}

/* ------------------------------------------------------------------ */
/* Locations                                                           */
/* ------------------------------------------------------------------ */

export async function getAllLocations({ signal } = {}) {
  const list = await fetchAllPages('/locations', 'locations', {}, { signal })
  return list.map(normalizeLocation)
}

export async function getLocation(id, { signal } = {}) {
  const data = await request(`/locations/${toValidId(id)}`, { signal })
  return normalizeLocation(data)
}

/* ------------------------------------------------------------------ */
/* Books                                                               */
/* ------------------------------------------------------------------ */

export async function getAllBooks({ signal } = {}) {
  const list = await fetchAllPages('/books', 'books', {}, { signal })
  return list.map(normalizeBook)
}

export async function getBook(id, { signal } = {}) {
  const data = await request(`/books/${toValidId(id)}`, { signal })
  return normalizeBook(data)
}

/* ------------------------------------------------------------------ */
/* Quotes                                                              */
/* ------------------------------------------------------------------ */

export async function getAllQuotes({ signal } = {}) {
  const list = await fetchAllPages('/quotes', 'quotes', {}, { signal })
  return list.map(normalizeQuote)
}

export async function getRandomQuote({ signal } = {}) {
  const data = await request('/quotes/random', { signal, useCache: false })
  return normalizeQuote(data)
}

// Quotes said by one character (e.g. on a character detail page).
// `names` can be one name or several (API name + display name), any case.
// Uses the cached full list instead of an extra API call per character.
export async function getQuotesBy(names, { signal } = {}) {
  const keys = new Set(
    [names].flat().map((name) => String(name ?? '').trim().toLowerCase()).filter(Boolean),
  )
  if (keys.size === 0) return []
  const quotes = await getAllQuotes({ signal })
  return quotes.filter((quote) => keys.has(quote.said.toLowerCase()))
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

// Archive totals for the home page. limit=1 keeps each response tiny because we only
// need the "total" field. The four requests run in parallel.
export async function getArchiveStats({ signal } = {}) {
  const readTotal = async (path) => {
    const data = await request(`${path}?limit=1`, { signal })
    return Number.isFinite(data?.total) ? data.total : 0
  }
  const [characters, locations, books, quotes] = await Promise.all([
    readTotal('/characters'),
    readTotal('/locations'),
    readTotal('/books'),
    readTotal('/quotes'),
  ])
  return { characters, locations, books, quotes }
}

/* ------------------------------------------------------------------ */
/* Summaries: Five Nights at Freddy's Wiki (Fandom), second source     */
/* ------------------------------------------------------------------ */

// Optional second data source. The FNaF API has no descriptions, the wiki does.
// Used for characters, books and locations. Tested 27.11.2026: action=parse and
// list=search work and send "Access-Control-Allow-Origin: *" when called with
// origin=*, so the browser can call the wiki directly (no proxy needed).
// prop=extracts is not installed on this wiki; /api/v1/Articles is blocked (403).
const FANDOM_WIKI_URL = 'https://fivenightsatfreddys.fandom.com'

/** One call to the wiki's api.php (same timeout as every request; logged in development). */
async function requestWiki(params, { signal, label }) {
  const path = `/api.php${buildQuery({ ...params, format: 'json', origin: '*' })}`
  try {
    return await fetchFromBase(FANDOM_WIKI_URL, path, signal)
  } catch (error) {
    if (import.meta.env.DEV && !signal?.aborted) console.error(`[api] Wiki request failed: ${label}`, error)
    throw error
  }
}

/** Returns the cached value for `key`, or runs `load` and caches its result (null included). */
async function withCache(key, load) {
  const cached = readCache(key)
  if (cached !== undefined) return cached
  const result = await load()
  writeCache(key, result) // not reached when load() throws (e.g. timeout): try again next time
  return result
}

// A disambiguation page lists several articles instead of describing one.
function isDisambiguation(categories, introText) {
  const names = (categories ?? []).map((category) => String(category?.['*'] ?? '').toLowerCase())
  return names.some((name) => name.includes('disambig')) || /\bmay refer to\b/i.test(introText)
}

/**
 * Short plain-text summary of one wiki article (the intro, 2-4 sentences), or
 * null when the page does not exist, is a disambiguation page or has no usable
 * text. Follows redirects and reports the final title as `resolvedTitle`.
 *
 * @param {string} title Wiki page title, e.g. "Freddy Fazbear".
 * @returns {Promise<{ text: string, resolvedTitle: string, sourceUrl: string } | null>}
 */
export async function getWikiSummary(title, { signal } = {}) {
  const pageTitle = String(title ?? '').trim().replace(/\s+/g, '_')
  if (!pageTitle) return null

  // The finished result (not the big HTML) is cached. v3: disambiguation check added.
  return withCache(`wiki-summary:v3:${pageTitle}`, async () => {
    const data = await requestWiki(
      {
        action: 'parse',
        page: pageTitle,
        prop: 'text|categories',
        section: 0, // only the intro
        redirects: 1, // "Golden Freddy" -> "Fredbear" etc.
      },
      { signal, label: pageTitle },
    )

    // A missing page is a normal JSON answer with an "error" field.
    const html = data?.parse?.text?.['*']
    if (data?.error || !html) return null

    const intro = extractIntroText(html)
    if (isDisambiguation(data.parse.categories, intro)) return null

    const text = shortenToSentences(intro)
    if (text.length < 40) return null

    // Title after redirects, e.g. "Golden Freddy" -> "Fredbear".
    const resolvedTitle = String(data.parse.title ?? title).trim()
    return {
      text,
      resolvedTitle,
      sourceUrl: `${FANDOM_WIKI_URL}/wiki/${encodeURIComponent(resolvedTitle.replace(/\s+/g, '_'))}`,
    }
  })
}

/**
 * Titles of the top 5 wiki search results for a query (cached).
 *
 * @param {string} query
 * @returns {Promise<string[]>}
 */
async function searchWikiTitles(query, { signal } = {}) {
  const q = String(query ?? '').trim()
  if (!q) return []
  return withCache(`wiki-search:v1:${q}`, async () => {
    const data = await requestWiki({ action: 'query', list: 'search', srsearch: q, srlimit: 5 }, { signal, label: q })
    return (data?.query?.search ?? []).map((result) => String(result.title ?? ''))
  })
}

/** Character biography: the wiki article with this title (see getWikiTitle in mainCast.js). */
export function getCharacterBio(title, options) {
  return getWikiSummary(title, options)
}

/**
 * Book summary. Book articles are usually named "<Series>: <Title>"
 * ("Fazbear Frights: Fetch"), and the plain title is often another article
 * (Fetch is also a character). So we search "<title> <series>" and only accept
 * a result whose title contains the book title (see pickBookArticle).
 *
 * @param {{ title: string, series: string }} book
 */
export async function getBookSummary(book, { signal } = {}) {
  const titles = await searchWikiTitles(`${book.title} ${book.series}`, { signal })
  const article = pickBookArticle(titles, book.title)
  return article ? getWikiSummary(article, { signal }) : null
}

/**
 * Location summary.
 * 1. Unique name: try the exact name first (null if missing or a disambiguation page).
 * 2. Otherwise, or when several API locations share the name ("Freddy Fazbear's
 *    Pizza" exists in FNaF 1, 2 and UCN), search "<name> <game>" and take the
 *    first result whose title contains the name ("Freddy Fazbear's Pizza (1987)").
 * 3. Nothing reliable: null (the page shows the fallback, never a guess).
 *
 * @param {{ name: string, game: string }} location
 * @param {{ signal?: AbortSignal, ambiguousName?: boolean }} [options]
 */
export async function getLocationSummary(location, { signal, ambiguousName = false } = {}) {
  if (!ambiguousName) {
    const exact = await getWikiSummary(location.name, { signal })
    if (exact) return exact
  }
  const titles = await searchWikiTitles(`${location.name} ${location.game}`, { signal })
  const article = pickLocationArticle(titles, location.name)
  return article ? getWikiSummary(article, { signal }) : null
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

// Ordered list of URLs to try for one image. The image component tries them one
// by one and shows a placeholder if all fail.
// Order: raw GitHub (direct 200), our fallback host, then the API workers
// (they answer with a 302 redirect to raw GitHub, so they come last).
export function getImageUrls(imgPath) {
  const path = String(imgPath ?? '').trim()
  if (!path) return []
  if (/^https?:\/\//i.test(path)) return [path]

  const relative = path.replace(/^\/+/, '')
  const bases = [RAW_IMAGE_URL, FALLBACK_IMAGE_URL, ...API_BASES]
    .map(trimTrailingSlash)
    .filter(Boolean)

  // A Set removes duplicates (e.g. if the fallback equals raw GitHub).
  return [...new Set(bases.map((base) => `${base}/${relative}`))]
}
