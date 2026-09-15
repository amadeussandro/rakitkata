<script setup>
import { formatTime } from '../composables/useGameState'

defineProps({
  timeLeft: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  lives: { type: Number, default: 3 },
  maxLives: { type: Number, default: 3 },
})

defineEmits(['exit'])
</script>

<template>
  <header class="hud">
    <button class="icon-btn" type="button" aria-label="Keluar dari permainan" @click="$emit('exit')">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      </svg>
    </button>

    <div class="hud__lives" role="img" :aria-label="`Nyawa ${lives} dari ${maxLives}`">
      <svg
        v-for="n in maxLives"
        :key="n"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        :class="{ 'is-lost': n > lives }"
        aria-hidden="true"
      >
        <path
          d="M12 20.5 4.2 12.9a4.9 4.9 0 0 1 6.9-6.9l.9.9.9-.9a4.9 4.9 0 0 1 6.9 6.9L12 20.5Z"
          fill="currentColor"
        />
      </svg>
    </div>

    <div class="hud__right">
      <span class="chip hud__time" :class="{ 'is-warn': timeLeft <= 10 }" aria-live="off">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="13" r="8" stroke="currentColor" stroke-width="2" />
          <path d="M12 9v4l2.5 2M9 2h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <span class="tnum"><span class="sr-only">Sisa waktu </span>{{ formatTime(timeLeft) }}</span>
      </span>
      <span class="chip hud__score">Skor <span class="tnum">{{ score }}</span></span>
    </div>
  </header>
</template>

<style scoped>
.hud {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}
.hud__lives {
  display: inline-flex;
  gap: 3px;
  color: var(--red);
}
.hud__lives svg {
  transition: opacity 200ms ease, transform 200ms ease;
}
.hud__lives svg.is-lost {
  opacity: 0.22;
  transform: scale(0.85);
}
.hud__right {
  margin-left: auto;
  display: flex;
  gap: 8px;
}
.hud__time {
  color: var(--orange);
}
.hud__time.is-warn {
  background: var(--orange-tint);
  border-color: transparent;
}
.hud__score {
  color: var(--azure);
  background: var(--azure-tint);
  border-color: transparent;
}
</style>
