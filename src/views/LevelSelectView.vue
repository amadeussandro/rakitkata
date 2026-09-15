<script setup>
import AppHeader from '../components/AppHeader.vue'
import { useProgress } from '../composables/useProgress'
import { LEVELS, TOTAL_LEVELS, DIFFICULTY_LABEL } from '../data/levels'

const { progress, completedCount, currentLevel, isCompleted, isLocked } = useProgress()

const pad = (n) => String(n).padStart(2, '0')

function stateOf(level) {
  if (isCompleted(level.id)) return 'done'
  if (currentLevel.value?.id === level.id) return 'current'
  if (isLocked(level.id)) return 'locked'
  return 'open'
}
</script>

<template>
  <main class="levels">
    <AppHeader title="Level" :subtitle="`${completedCount} dari ${TOTAL_LEVELS} selesai`" :back="{ name: 'home' }" />

    <div class="levels__body">
      <div class="levels__section meta">Kalimat dasar</div>
      <div class="levels__grid" role="list">
        <template v-for="level in LEVELS" :key="level.id">
          <RouterLink
            v-if="stateOf(level) !== 'locked'"
            :to="{ name: 'game', params: { levelId: level.id } }"
            class="lv"
            :class="'lv--' + stateOf(level)"
            role="listitem"
            :aria-label="`Level ${level.id}, ${DIFFICULTY_LABEL[level.difficulty]}, ${stateOf(level) === 'done' ? 'selesai' : 'tersedia'}`"
          >
            <span v-if="stateOf(level) === 'current'" class="lv__now">Main</span>
            <span class="lv__num tnum">{{ pad(level.id) }}</span>
            <span v-if="stateOf(level) === 'done'" class="lv__stars" aria-hidden="true">
              <svg v-for="n in 3" :key="n" width="11" height="11" viewBox="0 0 24 24" :class="{ 'is-on': n <= (progress.stars[level.id] || 0) }">
                <path d="m12 2.5 2.9 6 6.6.6-5 4.4 1.5 6.5L12 17.9 6 20.5l1.5-6.5-5-4.4 6.6-.6L12 2.5Z" fill="currentColor" />
              </svg>
            </span>
            <span v-else class="lv__sub">{{ level.words.length }} kata</span>
          </RouterLink>

          <div v-else class="lv lv--locked" role="listitem" :aria-label="`Level ${level.id}, terkunci`">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="5" y="10" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2" />
            </svg>
            <span class="lv__sub">{{ pad(level.id) }}</span>
          </div>
        </template>
      </div>

      <p class="levels__note">Selesaikan level untuk membuka level berikutnya.</p>
    </div>
  </main>
</template>

<style scoped>
.levels {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
}
.levels__body {
  padding: 22px 18px calc(24px + env(safe-area-inset-bottom, 0px));
}
.levels__section {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 2px 12px;
}
.levels__section::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--line);
}
.levels__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.lv {
  position: relative;
  aspect-ratio: 1;
  border-radius: var(--r-card);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--tile-shadow);
  text-decoration: none;
  color: var(--ink);
  transition: transform 120ms ease, box-shadow 200ms ease;
}
.lv:active {
  transform: scale(0.95);
}
.lv__num {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.lv__sub {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
}
.lv__stars {
  display: flex;
  gap: 2px;
  color: var(--line-2);
}
.lv__stars svg.is-on {
  color: var(--gold);
}

.lv--done {
  background: var(--green-tint);
  border-color: rgba(3, 152, 85, 0.25);
}
.lv--done .lv__num {
  color: var(--green);
}
.lv--current {
  background: var(--azure);
  border-color: var(--azure);
  box-shadow: 0 3px 0 var(--azure-deep), 0 10px 20px rgba(15, 121, 198, 0.28);
}
.lv--current .lv__num {
  color: #fff;
}
.lv--current .lv__sub {
  color: rgba(255, 255, 255, 0.85);
}
.lv__now {
  position: absolute;
  top: -9px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  background: var(--orange);
  color: #fff;
  padding: 3px 9px;
  border-radius: 999px;
  box-shadow: var(--tile-shadow);
}
.lv--locked {
  background: var(--fill);
  color: var(--faint);
  box-shadow: none;
  pointer-events: none;
}
.lv--locked .lv__sub {
  color: var(--faint);
}

.levels__note {
  margin: 18px 2px 0;
  font-size: 12.5px;
  color: var(--faint);
  font-weight: 600;
  text-align: center;
}
</style>
