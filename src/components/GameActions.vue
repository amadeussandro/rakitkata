<script setup>
defineProps({
  canCheck: { type: Boolean, default: false },
  solved: { type: Boolean, default: false },
  hintsLeft: { type: Number, default: 0 },
  nextLabel: { type: String, default: 'Lanjut' },
})

defineEmits(['hint', 'check', 'next'])
</script>

<template>
  <div class="actions">
    <template v-if="!solved">
      <button
        class="btn btn-ghost actions__hint"
        type="button"
        :disabled="hintsLeft <= 0"
        aria-label="Petunjuk"
        @click="$emit('hint')"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 18h6M10 21h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path
            d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.3 2.2h4.6c.2-.9.7-1.7 1.3-2.2A6 6 0 0 0 12 3Z"
            stroke="currentColor"
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
        Petunjuk
        <span class="actions__count tnum" aria-hidden="true">{{ hintsLeft }}</span>
      </button>
      <button class="btn btn-primary actions__check" type="button" :disabled="!canCheck" @click="$emit('check')">
        PERIKSA
      </button>
    </template>
    <button v-else class="btn btn-primary btn-block" type="button" @click="$emit('next')">
      {{ nextLabel.toUpperCase() }}
    </button>
  </div>
</template>

<style scoped>
.actions {
  flex: 0 0 auto;
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
.actions__hint {
  padding: 0 18px;
}
.actions__hint:disabled {
  opacity: 0.5;
}
.actions__count {
  margin-left: 2px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--orange-tint);
  color: var(--orange);
  font-size: 11px;
  font-weight: 800;
  display: grid;
  place-items: center;
}
.actions__check {
  flex: 1;
}
</style>
