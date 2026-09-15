/**
 * Mock level data for Susun Kata.
 *
 * `sentence` is the ground truth and is only used for validation.
 * `words` is the sentence split in reading order (punctuation stripped).
 *
 * When this is wired to a backend, this module is the only place that
 * needs to change: replace the static array with a fetch and keep the shape.
 */

function toWords(sentence) {
  return sentence.replace(/[.!?]$/, '').split(/\s+/)
}

const RAW = [
  { id: 1, sentence: 'Saya makan nasi.', difficulty: 'easy' },
  { id: 2, sentence: 'Saya pergi ke kampus.', difficulty: 'easy' },
  { id: 3, sentence: 'Saya sedang membaca buku.', difficulty: 'easy' },
  { id: 4, sentence: 'Saya membaca berita di pagi hari.', difficulty: 'medium' },
  { id: 5, sentence: 'Saya sedang belajar di perpustakaan.', difficulty: 'medium' },
  { id: 6, sentence: 'Anak itu sedang bermain bola.', difficulty: 'medium' },
  { id: 7, sentence: 'Kami menonton film di bioskop semalam.', difficulty: 'medium' },
  { id: 8, sentence: 'Ibu memasak sayur untuk makan malam.', difficulty: 'hard' },
  { id: 9, sentence: 'Mereka berlibur ke pantai setiap akhir pekan.', difficulty: 'hard' },
  { id: 10, sentence: 'Guru itu menjelaskan pelajaran dengan sangat sabar.', difficulty: 'hard' },
]

export const LEVELS = RAW.map((lv) => ({ ...lv, words: toWords(lv.sentence) }))

export const TOTAL_LEVELS = LEVELS.length

export function getLevel(id) {
  return LEVELS.find((lv) => lv.id === Number(id)) || null
}

export function getNextLevel(id) {
  const idx = LEVELS.findIndex((lv) => lv.id === Number(id))
  return idx >= 0 && idx + 1 < LEVELS.length ? LEVELS[idx + 1] : null
}

/** Fisher–Yates shuffle that never returns the input order (when length > 1). */
export function shuffleWords(items) {
  if (items.length < 2) return items.slice()
  let out
  do {
    out = items.slice()
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
  } while (out.every((item, i) => item === items[i]))
  return out
}

export const DIFFICULTY_LABEL = {
  easy: 'Mudah',
  medium: 'Sedang',
  hard: 'Sulit',
}
