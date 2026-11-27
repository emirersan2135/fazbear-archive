// Optional music-box sound made with the browser's Web Audio API (no audio
// files, no libraries). Off by default; only played when the user turns it on.
// The notes are a generic rising arpeggio, not a melody from any game.

// C major pentatonic, high octave: sounds like a small music box.
const NOTES_HZ = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093]

/**
 * Plays a few short bell-like notes, then closes its AudioContext.
 *
 * @param {number[]} frequencies Notes in Hz.
 * @param {number} [spacing=0.16] Seconds between notes.
 */
function playNotes(frequencies, spacing = 0.16) {
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContextClass) return // very old browser: just stay silent

  const context = new AudioContextClass()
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
  setTimeout(() => context.close().catch(() => {}), totalMs)
}

/** One soft note while winding; `step` 0-4 climbs up the scale. */
export function playWindTick(step) {
  playNotes([NOTES_HZ[Math.min(step, NOTES_HZ.length - 1)]])
}

/** Short rising arpeggio when the box is fully wound. */
export function playMusicBoxArpeggio() {
  playNotes([...NOTES_HZ, NOTES_HZ[3], NOTES_HZ[5]])
}
