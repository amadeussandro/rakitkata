<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import GameHud from '../components/GameHud.vue'
import ProgressBar from '../components/ProgressBar.vue'
import SentenceTrack from '../components/SentenceTrack.vue'
import WordBank from '../components/WordBank.vue'
import WordTile from '../components/WordTile.vue'
import FeedbackBanner from '../components/FeedbackBanner.vue'
import GameActions from '../components/GameActions.vue'
import HintModal from '../components/modals/HintModal.vue'
import ExitModal from '../components/modals/ExitModal.vue'
import LevelCompleteModal from '../components/modals/LevelCompleteModal.vue'
import GameCompleteModal from '../components/modals/GameCompleteModal.vue'

import { getLevel, getNextLevel, LEVELS, TOTAL_LEVELS } from '../data/levels'
import { useGameState, ZONE } from '../composables/useGameState'
import { useWordDrag } from '../composables/useWordDrag'
import { useProgress } from '../composables/useProgress'

const props = defineProps({ levelId: { type: [String, Number], required: true } })
const router = useRouter()

/* ---------------- state ---------------- */
const game = useGameState()
const { state } = game
const { progress, recordLevelComplete, resetProgress } = useProgress()

const level = computed(() => getLevel(props.levelId))
const nextLevel = computed(() => getNextLevel(props.levelId))
const isPlaying = computed(() => state.status === 'playing')

/* ---------------- drag ---------------- */
const trackRef = ref(null)
const bankRef = ref(null)

const { drag, displayList, onPointerDown } = useWordDrag({
  zoneEls: {
    [ZONE.SENTENCE]: computed(() => trackRef.value?.el),
    [ZONE.BANK]: computed(() => bankRef.value?.el),
  },
  getList: (zone) => (zone === ZONE.SENTENCE ? state.sentence : state.bank),
  onDrop: (id, zone, index) => game.moveWord(id, zone, index),
  onTap: (id) => game.toggleWord(id),
  enabled: isPlaying,
})

const sentenceItems = computed(() => displayList(ZONE.SENTENCE))
const bankItems = computed(() => displayList(ZONE.BANK))
const ghostWord = computed(() => (drag.active ? game.wordById(drag.id) : null))
const ghostSize = computed(() => ({ w: drag.ghost.w, h: drag.ghost.h }))

/* ---------------- feedback ---------------- */
const feedback = ref({ kind: '', message: '' })
const shake = ref(false)
let hintGlowTimer = null

function setFeedback(kind, message) {
  feedback.value = { kind, message }
}
function clearFeedback() {
  feedback.value = { kind: '', message: '' }
}

// Any rearrangement clears result colouring + message.
watch(
  () => [state.sentence.length, state.bank.length, state.sentence.join('|')],
  () => {
    if (isPlaying.value && feedback.value.kind !== 'info') clearFeedback()
  },
)

/* ---------------- modals ---------------- */
const showHint = ref(false)
const hintResult = ref(null)
const showExit = ref(false)
const showLevelComplete = ref(false)
const showGameComplete = ref(false)
const lastResult = ref({ gained: 0, combo: 0, stars: 0 })

/* ---------------- level lifecycle ---------------- */
function boot(keepCombo) {
  if (!level.value) return
  clearFeedback()
  showLevelComplete.value = false
  showGameComplete.value = false
  hintResult.value = null
  game.startLevel(level.value, { keepCombo })
}

onMounted(() => boot(false))
watch(() => props.levelId, () => boot(true))

/* ---------------- actions ---------------- */
function onCheck() {
  const result = game.checkAnswer()
  if (!result) return

  if (result.ok) {
    lastResult.value = result
    setFeedback(
      'ok',
      `<b>BENAR!</b><span class="sep">·</span>+${result.gained} poin<span class="sep">·</span>Combo x${result.combo}`,
    )
    recordLevelComplete({
      levelId: level.value.id,
      gained: result.gained,
      combo: result.combo,
      timeSeconds: game.elapsedSeconds.value,
      stars: result.stars,
    })
    window.setTimeout(() => (showLevelComplete.value = true), 700)
    return
  }

  shake.value = true
  window.setTimeout(() => (shake.value = false), 450)

  if (result.outOfLives) {
    setFeedback('err', 'Nyawa habis. Level diulang dengan susunan baru.')
    window.setTimeout(() => boot(false), 1400)
  } else {
    setFeedback('err', 'Belum tepat. Coba susun lagi.')
  }
}

function onHintOpen() {
  hintResult.value = null
  showHint.value = true
}

function onHintUse() {
  const res = game.useHint()
  if (!res) {
    showHint.value = false
    return
  }
  hintResult.value = res
  setFeedback('info', `Kata ke-${res.position + 1}: <b>${res.word}</b>`)
  window.clearTimeout(hintGlowTimer)
  hintGlowTimer = window.setTimeout(() => {
    if (state.hintWordId === res.wordId) state.hintWordId = null
    if (feedback.value.kind === 'info') clearFeedback()
  }, 6000)
}

function onNext() {
  showLevelComplete.value = false
  if (nextLevel.value) {
    router.push({ name: 'game', params: { levelId: nextLevel.value.id } })
  } else {
    showGameComplete.value = true
  }
}

function onRestartRun() {
  resetProgress()
  showGameComplete.value = false
  if (Number(props.levelId) === LEVELS[0].id) boot(false)
  else router.push({ name: 'game', params: { levelId: LEVELS[0].id } })
}

function onExitConfirm() {
  game.stopTimer()
  showExit.value = false
  router.push({ name: 'levels' })
}

const levelNumber = computed(() => LEVELS.findIndex((lv) => lv.id === level.value?.id) + 1)
</script>

<template>
  <main v-if="level" class="game" :class="{ 'game--dragging': drag.active }">
    <GameHud :time-left="state.timeLeft" :score="progress.totalScore" :lives="state.lives" @exit="showExit = true" />

    <ProgressBar :current="levelNumber" :total="TOTAL_LEVELS" />

    <section class="prompt">
      <div class="eyebrow">Susun Kata</div>
      <h1 class="headline prompt__title">Susun jadi kalimat yang benar</h1>
    </section>

    <SentenceTrack
      ref="trackRef"
      :items="sentenceItems"
      :word-by-id="game.wordById"
      :word-count="state.words.length"
      :flags="state.correctFlags"
      :status="state.status"
      :hot="drag.hotZone === ZONE.SENTENCE && drag.fromZone !== ZONE.SENTENCE"
      :shake="shake"
      :hint-word-id="state.hintWordId"
      :ghost-size="ghostSize"
      :interactive="isPlaying"
      @tile-pointerdown="onPointerDown"
      @tile-activate="game.toggleWord"
      @tile-nudge="game.nudgeWord"
    />

    <WordBank
      ref="bankRef"
      :items="bankItems"
      :word-by-id="game.wordById"
      :remaining="state.bank.length"
      :hot="drag.hotZone === ZONE.BANK && drag.fromZone !== ZONE.BANK"
      :hint-word-id="state.hintWordId"
      :ghost-size="ghostSize"
      :interactive="isPlaying"
      @tile-pointerdown="onPointerDown"
      @tile-activate="game.toggleWord"
    />

    <FeedbackBanner :kind="feedback.kind" :message="feedback.message" />

    <GameActions
      :can-check="game.canCheck.value"
      :solved="game.isSolved.value"
      :hints-left="state.hintsLeft"
      :next-label="nextLevel ? 'Lanjut' : 'Lihat hasil'"
      @hint="onHintOpen"
      @check="onCheck"
      @next="onNext"
    />

    <!-- Floating tile that follows the pointer -->
    <Teleport to="body">
      <WordTile
        v-if="drag.active"
        type="ghost"
        :word="ghostWord"
        :size="ghostSize"
        :class="{ 'is-snapping': drag.snapping }"
        :style="{ left: drag.ghost.x + 'px', top: drag.ghost.y + 'px' }"
      />
    </Teleport>

    <HintModal :open="showHint" :hints-left="state.hintsLeft" :result="hintResult" @close="showHint = false" @use="onHintUse" />
    <ExitModal :open="showExit" @close="showExit = false" @confirm="onExitConfirm" />
    <LevelCompleteModal
      :open="showLevelComplete"
      :gained="lastResult.gained"
      :combo="lastResult.combo"
      :stars="lastResult.stars"
      :sentence="level.sentence"
      :is-last="!nextLevel"
      @next="onNext"
      @levels="router.push({ name: 'levels' })"
    />
    <GameCompleteModal
      :open="showGameComplete"
      :total-score="progress.totalScore"
      :best-combo="progress.bestCombo"
      :total-time="progress.totalTimeSeconds"
      @restart="onRestartRun"
      @home="router.push({ name: 'home' })"
    />
  </main>
</template>

<style scoped>
.game {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 12px 18px calc(16px + env(safe-area-inset-bottom, 0px));
  overflow: hidden;
}
.prompt {
  flex: 0 0 auto;
  margin-top: 18px;
}
.prompt__title {
  margin-top: 7px;
  font-size: 24px;
}

/* Tight screens (360×640): trim vertical rhythm so everything fits. */
@media (max-height: 680px) {
  .prompt {
    margin-top: 12px;
  }
  .prompt__title {
    font-size: 21px;
  }
}
</style>
