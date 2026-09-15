<script setup>
import BaseModal from './BaseModal.vue'

defineProps({
  open: { type: Boolean, default: false },
  hintsLeft: { type: Number, default: 0 },
  result: { type: Object, default: null }, // { position, word } after using a hint
})

defineEmits(['close', 'use'])
</script>

<template>
  <BaseModal :open="open" labelled-by="hint-title" @close="$emit('close')">
    <div class="hint">
      <div class="hint__icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path d="M9 18h6M10 21h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.3 2.2h4.6c.2-.9.7-1.7 1.3-2.2A6 6 0 0 0 12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
        </svg>
      </div>
      <div class="eyebrow">Petunjuk</div>

      <template v-if="!result">
        <h3 id="hint-title" class="headline hint__title">Butuh bantuan?</h3>
        <p class="hint__body">
          Kami akan menunjukkan kata yang seharusnya berada di posisi berikutnya. Tersisa
          <b class="tnum">{{ hintsLeft }}</b> petunjuk untuk level ini.
        </p>
        <div class="hint__actions">
          <button class="btn btn-primary btn-block" type="button" :disabled="hintsLeft <= 0" @click="$emit('use')">
            Gunakan petunjuk
          </button>
          <button class="btn btn-quiet btn-block" type="button" @click="$emit('close')">Nanti saja</button>
        </div>
      </template>

      <template v-else>
        <h3 id="hint-title" class="headline hint__title">Kata ke-{{ result.position + 1 }}</h3>
        <div class="hint__word">{{ result.word }}</div>
        <p class="hint__body">Kata yang disorot adalah kata untuk posisi ini. Tarik ke tempatnya.</p>
        <div class="hint__actions">
          <button class="btn btn-primary btn-block" type="button" @click="$emit('close')">Mengerti</button>
        </div>
      </template>
    </div>
  </BaseModal>
</template>

<style scoped>
.hint {
  text-align: center;
}
.hint__icon {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: var(--orange-tint);
  color: var(--orange);
  display: grid;
  place-items: center;
  margin: 0 auto 14px;
}
.hint__title {
  font-size: 22px;
  margin-top: 6px;
}
.hint__body {
  margin: 10px auto 0;
  color: var(--ink-2);
  font-size: 14px;
  line-height: 1.5;
  max-width: 32ch;
}
.hint__word {
  display: inline-flex;
  margin-top: 14px;
  padding: 12px 22px;
  border-radius: var(--r-tile);
  background: var(--azure-tint);
  color: var(--azure);
  border: 1.5px dashed var(--azure);
  font-size: 20px;
  font-weight: 800;
}
.hint__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 22px;
}
</style>
