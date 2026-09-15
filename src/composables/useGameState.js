import { reactive, computed, onBeforeUnmount } from 'vue'
import { shuffleWords } from '../data/levels'

export const ZONE = { SENTENCE: 'sentence', BANK: 'bank' }

const MAX_LIVES = 3
const HINTS_PER_LEVEL = 3
const BASE_POINTS = 100
const TIME_BONUS_PER_SECOND = 2

/**
 * Per-level game state and rules: word placement, timer, scoring, checking,
 * hints and lives. No DOM here — the drag engine (useWordDrag) calls
 * `moveWord()` and everything else reacts.
 */
export function useGameState() {
  const state = reactive({
    level: null,
    words: [], // [{ id, text }]
    sentence: [], // word ids in the player's order
    bank: [], // word ids still available
    correctFlags: [], // per sentence position after a wrong check: true/false
    status: 'idle', // idle | playing | solved
    timeLimit: 0,
    timeLeft: 0,
    lives: MAX_LIVES,
    combo: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    wrongAttempts: 0,
    lastGain: 0,
    hintWordId: null, // tile glowing because of a hint
    hintPosition: -1,
  })

  let timerId = null

  const wordById = (id) => state.words.find((w) => w.id === id)
  const textAt = (id) => wordById(id)?.text ?? ''

  const isComplete = computed(() => state.sentence.length === state.words.length)
  const canCheck = computed(() => isComplete.value && state.status === 'playing')
  const isSolved = computed(() => state.status === 'solved')
  const sentenceText = computed(() => state.sentence.map(textAt).join(' '))
  const elapsedSeconds = computed(() => Math.max(0, state.timeLimit - state.timeLeft))

  /* ---------------- level lifecycle ---------------- */

  function startLevel(level, { keepCombo = true } = {}) {
    stopTimer()
    const words = level.words.map((text, i) => ({ id: `${level.id}-${i}`, text }))
    state.level = level
    state.words = words
    state.sentence = []
    state.bank = shuffleWords(words.map((w) => w.id))
    state.correctFlags = []
    state.status = 'playing'
    state.timeLimit = 30 + words.length * 8
    state.timeLeft = state.timeLimit
    state.lives = MAX_LIVES
    state.hintsLeft = HINTS_PER_LEVEL
    state.hintsUsed = 0
    state.wrongAttempts = 0
    state.lastGain = 0
    state.hintWordId = null
    state.hintPosition = -1
    if (!keepCombo) state.combo = 0
    startTimer()
  }

  function startTimer() {
    stopTimer()
    timerId = setInterval(() => {
      if (state.status !== 'playing') return stopTimer()
      state.timeLeft = Math.max(0, state.timeLeft - 1)
      if (state.timeLeft === 0) stopTimer()
    }, 1000)
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId)
    timerId = null
  }

  onBeforeUnmount(stopTimer)

  /* ---------------- word placement ---------------- */

  function listOf(zone) {
    return zone === ZONE.SENTENCE ? state.sentence : state.bank
  }

  /**
   * Move a word to `toZone` at `index`. Works for bank→sentence,
   * sentence→sentence (reorder) and sentence→bank.
   */
  function moveWord(id, toZone, index) {
    if (state.status !== 'playing') return
    for (const list of [state.sentence, state.bank]) {
      const i = list.indexOf(id)
      if (i >= 0) list.splice(i, 1)
    }
    const target = listOf(toZone)
    const clamped = Math.max(0, Math.min(index, target.length))
    target.splice(clamped, 0, id)
    clearFeedback()
  }

  /** Tap / keyboard fallback: send a word to the other zone. */
  function toggleWord(id) {
    if (state.sentence.includes(id)) moveWord(id, ZONE.BANK, state.bank.length)
    else moveWord(id, ZONE.SENTENCE, state.sentence.length)
  }

  /** Keyboard fallback: nudge a sentence word left/right. */
  function nudgeWord(id, delta) {
    const i = state.sentence.indexOf(id)
    if (i < 0) return
    const j = Math.max(0, Math.min(state.sentence.length - 1, i + delta))
    if (j !== i) moveWord(id, ZONE.SENTENCE, j)
  }

  function clearFeedback() {
    state.correctFlags = []
    state.hintWordId = null
    state.hintPosition = -1
  }

  /* ---------------- checking ---------------- */

  function checkAnswer() {
    if (!canCheck.value) return null
    const target = state.level.words
    const placed = state.sentence.map(textAt)
    const flags = placed.map((w, i) => w === target[i])
    const ok = flags.every(Boolean)

    if (ok) {
      stopTimer()
      state.status = 'solved'
      state.combo += 1
      state.lastGain = BASE_POINTS + state.timeLeft * TIME_BONUS_PER_SECOND
      state.correctFlags = flags
      return { ok: true, gained: state.lastGain, combo: state.combo, stars: computeStars() }
    }

    state.wrongAttempts += 1
    state.combo = 0
    state.lives = Math.max(0, state.lives - 1)
    state.correctFlags = flags
    state.hintWordId = null
    const outOfLives = state.lives === 0
    return { ok: false, outOfLives }
  }

  function computeStars() {
    let stars = 3
    if (state.wrongAttempts >= 1) stars -= 1
    if (state.wrongAttempts >= 3 || state.hintsUsed >= 2) stars -= 1
    return Math.max(1, stars)
  }

  /* ---------------- hint ---------------- */

  /**
   * Finds the first position that is empty or wrong and returns the word that
   * belongs there. The tile is glowed and, if it sits in the bank, the caller
   * can show where it goes.
   */
  function useHint() {
    if (state.hintsLeft <= 0 || state.status !== 'playing') return null
    const target = state.level.words
    const placed = state.sentence.map(textAt)
    const pos = target.findIndex((w, i) => placed[i] !== w)
    if (pos < 0) return null

    const needed = target[pos]
    // Prefer a tile that is not already sitting correctly somewhere else.
    const candidates = state.words.filter((w) => w.text === needed)
    const tile =
      candidates.find((w) => state.bank.includes(w.id)) ||
      candidates.find((w) => state.sentence.indexOf(w.id) !== pos) ||
      candidates[0]

    state.hintsLeft -= 1
    state.hintsUsed += 1
    state.hintWordId = tile.id
    state.hintPosition = pos
    return { position: pos, word: needed, wordId: tile.id }
  }

  return {
    state,
    isComplete,
    canCheck,
    isSolved,
    sentenceText,
    elapsedSeconds,
    wordById,
    startLevel,
    stopTimer,
    moveWord,
    toggleWord,
    nudgeWord,
    checkAnswer,
    useHint,
    clearFeedback,
  }
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
