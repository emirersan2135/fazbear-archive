// Turns the HTML of a Fandom wiki intro into a few sentences of plain text.
// The HTML is only parsed into an inert document to read its text. It is never
// put into the page, so no wiki markup or script can run on our site.

// Leading notes like "This page is about the springlock suit…" are not part of the bio.
const HATNOTE_PATTERN = /^(this (page|article) is|this is the page|for the character|for other|for another|if you're looking)/i

// Parts of the intro HTML that are not running text.
const NON_TEXT_SELECTOR = [
  'aside', // infobox
  'table',
  'figure',
  'sup', // citation numbers [1]
  'style',
  'script',
  'noscript',
  // Fandom's "Quick Answers" box: a <section> with <details> and a heading.
  // Its class name looks generated (e.g. "trfc161"), so remove by element type.
  'section',
  'details',
  'h1, h2, h3, h4, h5, h6',
  'svg',
  'img',
  '.notice',
  '.dablink',
  '.hatnote',
  '.toc',
  '.reference',
  '.navbox',
  '.mw-empty-elt',
].join(',')

/**
 * Plain text of a wiki intro, without infobox, tables, citations and hatnotes.
 *
 * @param {string} html The "text" field of action=parse.
 * @returns {string}
 */
export function extractIntroText(html) {
  // DOMParser builds a separate document: scripts don't run, images don't load.
  const doc = new DOMParser().parseFromString(String(html ?? ''), 'text/html')
  const root = doc.querySelector('.mw-parser-output') ?? doc.body

  root.querySelectorAll(NON_TEXT_SELECTOR).forEach((node) => node.remove())

  // A paragraph that is completely in italics is a hatnote ("This page is about…").
  root.querySelectorAll('p').forEach((paragraph) => {
    const italic = paragraph.querySelector('i')
    if (italic?.textContent.trim() === paragraph.textContent.trim()) paragraph.remove()
  })

  return root.textContent
    .replace(/\[(\d+|citation needed|note \d+)\]/gi, '') // leftover citation markers
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Letters and digits only, "&" read as "and":
 * "Circus Baby's Entertainment & Rental" -> "circusbabysentertainmentandrental"
 *
 * @param {string} text
 */
export function compactTitle(text) {
  return String(text ?? '')
    .toLowerCase()
    .replaceAll('&', 'and')
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Picks the wiki article for a book from search results, or null.
 * Best first: "<Series>: <Title>" (ends with the title), then the exact title,
 * then "<Title>: An Interactive Novel" (starts with it), then any title that
 * contains it. Results that don't contain the book title are never used.
 *
 * @param {string[]} titles Search result titles.
 * @param {string} bookTitle
 */
export function pickBookArticle(titles, bookTitle) {
  const wanted = compactTitle(bookTitle)
  if (!wanted) return null
  const rank = (title) => {
    const candidate = compactTitle(title)
    if (candidate !== wanted && candidate.endsWith(wanted)) return 0
    if (candidate === wanted) return 1
    if (candidate.startsWith(wanted)) return 2
    if (candidate.includes(wanted)) return 3
    return null // unrelated result
  }
  const ranked = titles
    .map((title) => ({ title, score: rank(title) }))
    .filter((entry) => entry.score !== null)
    .sort((a, b) => a.score - b.score) // stable: keeps search order inside a rank
  return ranked[0]?.title ?? null
}

/**
 * Picks the wiki article for a location: the first search result (most
 * relevant for "<name> <game>") whose title contains the location name.
 *
 * @param {string[]} titles
 * @param {string} name
 */
export function pickLocationArticle(titles, name) {
  const wanted = compactTitle(name)
  if (!wanted) return null
  return titles.find((title) => compactTitle(title).includes(wanted)) ?? null
}

/**
 * Keeps the first 2-4 sentences, at most about `maxChars`, cut at a sentence end.
 * Leading hatnote sentences are skipped.
 *
 * @param {string} text
 * @param {number} [maxChars=500]
 * @returns {string}
 */
export function shortenToSentences(text, maxChars = 500) {
  // A sentence = text up to . ! or ?, plus a closing quote/bracket if there is one.
  // Text after the last sentence end (no full stop) is ignored.
  const sentences = String(text ?? '').match(/[^.!?]+[.!?]+["')\]]?/g) ?? []
  const usable = sentences.map((sentence) => sentence.trim()).filter(Boolean)
  while (usable.length > 0 && HATNOTE_PATTERN.test(usable[0])) usable.shift()

  let result = ''
  for (const sentence of usable.slice(0, 4)) {
    const next = result ? `${result} ${sentence}` : sentence
    // Always keep at least the first sentence; stop before going over the limit.
    if (result && next.length > maxChars) break
    result = next
  }

  // One very long first sentence: cut at a word and add "…".
  if (result.length > maxChars) {
    const cut = result.slice(0, maxChars)
    result = `${cut.slice(0, cut.lastIndexOf(' ')).trimEnd()}…`
  }
  return result
}
