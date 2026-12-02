const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/** 4 → "Four" (or "four"); larger numbers stay as digits. */
export function countWord(n: number, capital = false) {
  const w = WORDS[n] ?? String(n)
  return capital ? w[0].toUpperCase() + w.slice(1) : w
}
