<script setup>
import BaseModal from './BaseModal.vue'
import { formatTime } from '../../composables/useGameState'

defineProps({
  open: { type: Boolean, default: false },
  totalScore: { type: Number, default: 0 },
  bestCombo: { type: Number, default: 0 },
  totalTime: { type: Number, default: 0 },
})

defineEmits(['restart', 'home'])
</script>

<template>
  <BaseModal :open="open" labelled-by="done-title" :dismissible="false">
    <div class="done">
      <div class="eyebrow">Susun Kata</div>
      <h3 id="done-title" class="headline done__title">Selesai!</h3>
      <p class="done__body">Semua kalimat sudah tersusun rapi.</p>

      <div class="done__stats">
        <div class="done__stat">
          <b class="tnum done__stat--azure">{{ totalScore }}</b>
          <small>Total skor</small>
        </div>
        <div class="done__stat">
          <b class="tnum done__stat--gold">x{{ bestCombo }}</b>
          <small>Best combo</small>
        </div>
        <div class="done__stat">
          <b class="tnum done__stat--green">{{ formatTime(totalTime) }}</b>
          <small>Waktu</small>
        </div>
      </div>

      <div class="done__actions">
        <button class="btn btn-primary btn-block" type="button" @click="$emit('restart')">MAIN LAGI</button>
        <button class="btn btn-quiet btn-block" type="button" @click="$emit('home')">Ke beranda</button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.done {
  text-align: center;
}
.done__title {
  font-size: 30px;
  margin-top: 6px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.done__body {
  margin: 8px 0 0;
  color: var(--ink-2);
  font-size: 14px;
}
.done__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 18px;
}
.done__stat {
  background: var(--fill);
  border: 1px solid var(--line);
  border-radius: var(--r-btn);
  padding: 14px 6px;
}
.done__stat b {
  display: block;
  font-size: 20px;
  font-weight: 800;
  line-height: 1;
}
.done__stat--azure {
  color: var(--azure);
}
.done__stat--gold {
  color: var(--gold);
}
.done__stat--green {
  color: var(--green);
}
.done__stat small {
  display: block;
  margin-top: 6px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}
.done__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 22px;
}
</style>
