import { reactive, computed, watch } from 'vue'
import { LEVELS, TOTAL_LEVELS } from '../data/levels'

/**
 * Cross-screen player progress (Home, Level Select, Game all read this).
 *
 * Module-scoped reactive state is enough for an MVP; it is persisted to
 * localStorage so a refresh does not wipe the run. When a backend exists,
 * `load()` / `save()` become the sync points — nothing else needs to move.
 */
const STORAGE_KEY = 'susun-kata:progress:v1'

const defaults = () => ({
  completedLevels: [], // level ids, in completion order
  totalScore: 0,
  bestCombo: 0,
  totalTimeSeconds: 0,
  stars: {}, // levelId -> 1..3
})

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults()
    return { ...defaults(), ...JSON.parse(raw) }
  } catch {
    return defaults()
  }
}

const progress = reactive(load())

watch(
  progress,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      /* storage unavailable: play on in memory */
    }
  },
  { deep: true },
)

export function useProgress() {
  const completedCount = computed(() => progress.completedLevels.length)

  /** The first level not yet completed, or null when the run is finished. */
  const currentLevel = computed(
    () => LEVELS.find((lv) => !progress.completedLevels.includes(lv.id)) || null,
  )

  const isAllCompleted = computed(() => completedCount.value >= TOTAL_LEVELS)

  function isCompleted(levelId) {
    return progress.completedLevels.includes(levelId)
  }

  /** Locked when any earlier level is still unfinished. */
  function isLocked(levelId) {
    const idx = LEVELS.findIndex((lv) => lv.id === levelId)
    return LEVELS.slice(0, idx).some((lv) => !isCompleted(lv.id))
  }

  function recordLevelComplete({ levelId, gained, combo, timeSeconds, stars }) {
    if (!isCompleted(levelId)) progress.completedLevels.push(levelId)
    progress.totalScore += gained
    progress.bestCombo = Math.max(progress.bestCombo, combo)
    progress.totalTimeSeconds += timeSeconds
    progress.stars[levelId] = Math.max(progress.stars[levelId] || 0, stars)
  }

  function resetProgress() {
    Object.assign(progress, defaults())
  }

  return {
    progress,
    completedCount,
    currentLevel,
    isAllCompleted,
    isCompleted,
    isLocked,
    recordLevelComplete,
    resetProgress,
  }
}
