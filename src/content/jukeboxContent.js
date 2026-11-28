// Jukebox content.
//
// A note from me: the arcade only plays two melodies that are free to use
// (public domain): Bizet's "Toreador March" from Carmen (1875), which you hear
// in FNaF 1 when the power runs out, and Henry Clay Work's "My Grandfather's
// Clock" (1876), the melody of the Puppet's music box in FNaF 2. Both are
// played as my own 8-bit versions. Fan songs belong to their artists, so they
// are only links that open a YouTube search; nothing is played or embedded.

export const ARCADE_TUNES = [
  {
    id: 'toreador',
    title: 'Toreador March',
    composer: 'Georges Bizet, from Carmen (1875)',
    note: 'The tune heard in FNaF 1 when the power goes out.',
  },
  {
    id: 'clock',
    title: "My Grandfather's Clock",
    composer: 'Henry Clay Work (1876)',
    note: "The melody of the Puppet's music box in FNaF 2.",
  },
]

export const FAN_SONGS = [
  { title: "Five Nights at Freddy's", artist: 'The Living Tombstone' },
  { title: "It's Been So Long", artist: 'The Living Tombstone' },
  { title: 'Join Us for a Bite', artist: 'JT Music' },
]

/** A YouTube search for the song (never a guessed video id). */
export const youtubeSearchUrl = (song) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.title} ${song.artist}`)}`
