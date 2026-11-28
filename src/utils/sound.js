// All sound on the site, made with the browser's Web Audio API (no audio files,
// no libraries): the music box notes on the Puppet's page, the ringing desk
// phone on the home page and the 8-bit sound effects of the arcade games. Whether sound plays at all is the global setting in
// SoundContext. Nothing here ever throws: without Web Audio the site stays silent.

// C major pentatonic, high octave: sounds like a small music box.
// A generic rising arpeggio, not a melody from any game.
const MUSIC_BOX_HZ = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093]

// Old telephone bell: two tones that alternate quickly, ringing 2 s, quiet 2 s.
const RING_LOW_HZ = 440
const RING_HIGH_HZ = 480
const RING_TRILL_HZ = 20 // how many times per second the two tones swap
const RING_ON_S = 2
const RING_PERIOD_S = 4 // 2 s ring + 2 s pause
const RING_VOLUME = 0.08

/** A new AudioContext, or null when the browser has no Web Audio. */
function createContext() {
  try {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext
    return AudioContextClass ? new AudioContextClass() : null
  } catch {
    return null
  }
}

/** Closes a context and ignores any error (it may already be closed). */
function closeContext(context) {
  try {
    context.close().catch(() => {})
  } catch {
    // already closed
  }
}

/**
 * Plays a few short bell-like notes, then closes its AudioContext.
 *
 * @param {number[]} frequencies Notes in Hz.
 * @param {number} [spacing=0.16] Seconds between notes.
 */
function playNotes(frequencies, spacing = 0.16) {
  const context = createContext()
  if (!context) return
  const start = context.currentTime + 0.02

  frequencies.forEach((frequency, index) => {
    const time = start + index * spacing
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(frequency, time)
    // Quick attack, soft decay: a plucked "ting".
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.12, time + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.5)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(time)
    oscillator.stop(time + 0.55)
  })

  // Free the audio device when the last note has finished.
  const totalMs = (frequencies.length * spacing + 0.7) * 1000
  setTimeout(() => closeContext(context), totalMs)
}

// 8-bit sound effects: [frequency in Hz (0 = short rest), seconds] steps.
const EFFECTS = {
  coin: { wave: 'square', steps: [[988, 0.07], [1319, 0.22]] },
  start: { wave: 'square', steps: [[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.18]] },
  correct: { wave: 'square', steps: [[784, 0.07], [1047, 0.14]] },
  wrong: { wave: 'square', steps: [[220, 0.14], [165, 0.24]] },
  chime: { wave: 'triangle', steps: [[1047, 0.25], [1319, 0.25], [1568, 0.5]] },
  gameOver: { wave: 'square', steps: [[392, 0.18], [330, 0.18], [262, 0.18], [196, 0.4]] },
  // Whack-a-Bot
  bonk: { wave: 'square', steps: [[330, 0.04], [196, 0.07]], volume: 0.07 },
  // Party Run
  pickup: { wave: 'square', steps: [[660, 0.05], [880, 0.08]] },
  deliver: { wave: 'triangle', steps: [[784, 0.09], [988, 0.09], [1319, 0.22]] },
  hit: { wave: 'square', steps: [[180, 0.08], [0, 0.03], [140, 0.18]] },
  levelComplete: { wave: 'square', steps: [[523, 0.1], [659, 0.1], [784, 0.1], [0, 0.05], [784, 0.1], [1047, 0.35]] },
  footsteps: { wave: 'triangle', steps: [[90, 0.06], [0, 0.22], [80, 0.06], [0, 0.22], [90, 0.06]], volume: 0.12 },
}

/**
 * Plays one short 8-bit sound effect (coin, start, correct, wrong, chime,
 * gameOver, footsteps, pickup, deliver, hit, levelComplete). The caller checks the global sound setting
 * (useSoundEffects does that).
 *
 * @param {keyof typeof EFFECTS} name
 */
export function playEffect(name) {
  const effect = EFFECTS[name]
  const context = effect ? createContext() : null
  if (!context) return
  const volume = effect.volume ?? 0.05
  let time = context.currentTime + 0.02

  for (const [frequency, seconds] of effect.steps) {
    if (frequency > 0) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = effect.wave
      oscillator.frequency.setValueAtTime(frequency, time)
      // Hard on, quick release at the end: the "chiptune" sound.
      gain.gain.setValueAtTime(volume, time)
      gain.gain.setValueAtTime(volume, time + seconds * 0.8)
      gain.gain.linearRampToValueAtTime(0, time + seconds)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(time)
      oscillator.stop(time + seconds)
    }
    time += seconds
  }
  setTimeout(() => closeContext(context), (time - context.currentTime + 0.3) * 1000)
}

/** One soft note while winding the music box; `step` 0-4 climbs up the scale. */
export function playWindTick(step) {
  playNotes([MUSIC_BOX_HZ[Math.min(step, MUSIC_BOX_HZ.length - 1)]])
}

/** Short rising arpeggio when the music box is fully wound. */
export function playMusicBoxArpeggio() {
  playNotes([...MUSIC_BOX_HZ, MUSIC_BOX_HZ[3], MUSIC_BOX_HZ[5]])
}

/**
 * Starts the phone ring and keeps ringing until stop() is called.
 *
 * Browsers only allow sound after the visitor has interacted with the page.
 * Before that, the AudioContext starts "suspended" (silent). The caller can
 * show a button that calls resume() (a click is an interaction) and listen to
 * onSuspendedChange to know when to show or hide it.
 *
 * @param {(suspended: boolean) => void} [onSuspendedChange]
 * @returns {{ stop: () => void, resume: () => void, suspended: boolean }}
 */
export function startPhoneRing(onSuspendedChange = () => {}) {
  const context = createContext()
  if (!context) return { stop() {}, resume() {}, suspended: false }

  // One oscillator whose pitch jumps between 440 and 480 Hz twenty times a
  // second (a square wave "LFO" pushes the frequency up and down by 20 Hz).
  const tone = context.createOscillator()
  tone.type = 'triangle'
  tone.frequency.value = (RING_LOW_HZ + RING_HIGH_HZ) / 2
  const trill = context.createOscillator()
  trill.type = 'square'
  trill.frequency.value = RING_TRILL_HZ
  const trillDepth = context.createGain()
  trillDepth.gain.value = (RING_HIGH_HZ - RING_LOW_HZ) / 2
  trill.connect(trillDepth).connect(tone.frequency)

  // The ring/pause rhythm is a volume envelope on this gain node.
  const ring = context.createGain()
  ring.gain.value = 0
  tone.connect(ring).connect(context.destination)
  tone.start()
  trill.start()

  // Schedule ring cycles a little ahead of time. While the context is
  // suspended its clock stands still, so no cycles pile up.
  let nextCycle = context.currentTime + 0.05
  function scheduleAhead() {
    while (nextCycle < context.currentTime + RING_PERIOD_S) {
      const t = Math.max(nextCycle, context.currentTime + 0.02)
      ring.gain.setValueAtTime(0, t)
      ring.gain.linearRampToValueAtTime(RING_VOLUME, t + 0.03)
      ring.gain.setValueAtTime(RING_VOLUME, t + RING_ON_S - 0.05)
      ring.gain.linearRampToValueAtTime(0, t + RING_ON_S)
      nextCycle = t + RING_PERIOD_S
    }
  }
  scheduleAhead()
  const intervalId = setInterval(scheduleAhead, 500)

  const report = () => onSuspendedChange(context.state === 'suspended')
  context.addEventListener('statechange', report)

  let stopped = false
  return {
    suspended: context.state === 'suspended',
    stop() {
      if (stopped) return
      stopped = true
      clearInterval(intervalId)
      context.removeEventListener('statechange', report)
      try {
        ring.gain.cancelScheduledValues(0)
        ring.gain.value = 0
      } catch {
        // context already closed
      }
      closeContext(context)
    },
    resume() {
      if (stopped) return
      try {
        context.resume().catch(() => {})
      } catch {
        // stays silent
      }
    },
  }
}

// ---------------------------------------------------------------------------
// Jukebox: 8-bit loops of two public-domain melodies (19th century), written
// as notes here: [note name, length in beats]. "R" is a rest. The melody plays
// on a square wave, a simple bass line on a triangle wave. Only the main
// theme of each piece, kept short.

const NOTE_STEPS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 }

/** "A4" -> 440 Hz, "C5" -> 523.25 Hz, "R" -> 0 (rest). */
export function noteFrequency(note) {
  const match = /^([A-G][#b]?)(\d)$/.exec(note)
  if (!match) return 0
  const midi = (Number(match[2]) + 1) * 12 + NOTE_STEPS[match[1]]
  return 440 * 2 ** ((midi - 69) / 12)
}

export const TUNES = {
  // "Toreador March" – Georges Bizet, from Carmen (1875). Public domain. Main theme, in F.
  toreador: {
    bpm: 116,
    melody: [
      ['C5', 1.5], ['D5', 0.5], ['C5', 1], ['A4', 1],
      ['A4', 1], ['A4', 0.5], ['G4', 0.5], ['A4', 0.5], ['Bb4', 0.5], ['A4', 1],
      ['Bb4', 1.5], ['G4', 0.5], ['C5', 1], ['A4', 1],
      ['F4', 1], ['D4', 0.5], ['G4', 0.5], ['C4', 2],
      ['C5', 1.5], ['D5', 0.5], ['C5', 1], ['A4', 1],
      ['A4', 1], ['A4', 0.5], ['G4', 0.5], ['A4', 0.5], ['Bb4', 0.5], ['A4', 1],
      ['Bb4', 1], ['G4', 1], ['C5', 1], ['A4', 1],
      ['G4', 1], ['C5', 1], ['F4', 2],
    ],
    bass: [['F2', 4], ['F2', 4], ['C3', 4], ['C3', 4], ['F2', 4], ['F2', 4], ['C3', 4], ['F2', 4]],
  },
  // "My Grandfather's Clock" – Henry Clay Work (1876). Public domain. Opening phrases, in C.
  clock: {
    bpm: 104,
    melody: [
      ['G4', 1],
      ['C5', 1], ['B4', 0.5], ['C5', 0.5], ['D5', 1], ['C5', 0.5], ['D5', 0.5],
      ['E5', 1], ['F5', 0.5], ['E5', 0.5], ['A5', 1], ['D5', 0.5], ['D5', 0.5],
      ['C5', 1], ['C5', 1], ['B4', 1], ['A4', 0.5], ['B4', 0.5],
      ['C5', 3], ['G4', 1],
      ['C5', 1], ['B4', 0.5], ['C5', 0.5], ['D5', 1], ['C5', 0.5], ['D5', 0.5],
      ['E5', 1], ['F5', 0.5], ['E5', 0.5], ['A5', 1], ['D5', 0.5], ['D5', 0.5],
      ['C5', 1], ['C5', 1], ['B4', 1], ['A4', 0.5], ['B4', 0.5],
      ['C5', 4],
    ],
    bass: [['R', 1], ['C3', 4], ['C3', 4], ['F3', 2], ['G3', 2], ['C3', 4], ['C3', 4], ['C3', 4], ['F3', 2], ['G3', 2], ['C3', 4]],
  },
}

// Schedules one voice (a list of notes) from `start`; returns the end time.
function scheduleVoice(context, notes, { start, beat, wave, volume }) {
  let time = start
  for (const [note, beats] of notes) {
    const frequency = noteFrequency(note)
    const length = beats * beat
    if (frequency > 0) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = wave
      oscillator.frequency.setValueAtTime(frequency, time)
      gain.gain.setValueAtTime(volume, time)
      gain.gain.setValueAtTime(volume, time + length * 0.85)
      gain.gain.linearRampToValueAtTime(0, time + length * 0.98)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(time)
      oscillator.stop(time + length)
    }
    time += length
  }
  return time
}

/**
 * Plays a tune from TUNES in a loop until stop() is called. Each pass is
 * scheduled just before the previous one ends. stop() silences it at once and
 * closes the AudioContext. Never throws; without Web Audio it does nothing.
 *
 * @param {keyof typeof TUNES} id
 * @returns {{ stop: () => void }}
 */
export function startTune(id) {
  const tune = TUNES[id]
  const context = tune ? createContext() : null
  if (!context) return { stop() {} }
  const beat = 60 / tune.bpm
  let timeoutId = null
  let stopped = false

  function schedulePass(start) {
    if (stopped) return
    const end = Math.max(
      scheduleVoice(context, tune.melody, { start, beat, wave: 'square', volume: 0.045 }),
      scheduleVoice(context, tune.bass, { start, beat, wave: 'triangle', volume: 0.07 }),
    )
    // Queue the next pass shortly before this one ends.
    const wait = Math.max(0, (end - context.currentTime - 0.3) * 1000)
    timeoutId = setTimeout(() => schedulePass(end), wait)
  }
  schedulePass(context.currentTime + 0.05)

  return {
    stop() {
      if (stopped) return
      stopped = true
      clearTimeout(timeoutId)
      closeContext(context)
    },
  }
}
