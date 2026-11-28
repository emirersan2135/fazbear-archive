// Small random helpers shared by the whole site (games, "Random" buttons,
// easter eggs), so Math.random() tricks are not repeated everywhere.

/** A shuffled copy (Fisher-Yates); the input array is not changed. */
export function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** One random item, or undefined for an empty list. */
export function pickRandom(items) {
  return items.length > 0 ? items[Math.floor(Math.random() * items.length)] : undefined
}

/** `count` different random items (fewer if the list is shorter). */
export function sample(items, count) {
  return shuffle(items).slice(0, count)
}

/** A whole number from 1 to `sides`, like rolling a die. */
export function rollDie(sides) {
  return 1 + Math.floor(Math.random() * sides)
}
