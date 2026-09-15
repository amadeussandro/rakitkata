<script setup>
import BaseModal from './BaseModal.vue'

defineProps({
  open: { type: Boolean, default: false },
  gained: { type: Number, default: 0 },
  combo: { type: Number, default: 1 },
  stars: { type: Number, default: 0 },
  sentence: { type: String, default: '' },
  isLast: { type: Boolean, default: false },
})

defineEmits(['next', 'levels'])
</script>

<template>
  <BaseModal :open="open" labelled-by="win-title" :dismissible="false">
    <div class="win">
      <div class="win__check" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <path d="m5 13 4 4 10-11" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <h3 id="win-title" class="headline win__title">Benar!</h3>
      <p class="win__sentence">“{{ sentence }}”</p>

      <div class="win__stars" :aria-label="`${stars} dari 3 bintang`" role="img">
        <svg v-for="n in 3" :key="n" width="28" height="28" viewBox="0 0 24 24" :class="{ 'is-on': n <= stars }" :style="{ animationDelay: 120 + n * 120 + 'ms' }" aria-hidden="true">
          <path d="m12 2.5 2.9 6 6.6.6-5 4.4 1.5 6.5L12 17.9 6 20.5l1.5-6.5-5-4.4 6.6-.6L12 2.5Z" fill="currentColor" />
        </svg>
      </div>

      <div class="win__stats">
        <div class="win__stat">
          <b class="tnum win__stat--gold">+{{ gained }}</b>
          <small>Poin</small>
        </div>
        <div class="win__stat">
          <b class="tnum win__stat--azure">x{{ combo }}</b>
          <small>Combo</small>
        </div>
      </div>

      <div class="win__actions">
        <button class="btn btn-primary btn-block" type="button" @click="$emit('next')">
          {{ isLast ? 'LIHAT HASIL' : 'LANJUT' }}
        </button>
        <button class="btn btn-quiet btn-block" type="button" @click="$emit('levels')">Pilih level lain</button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.win {
  text-align: center;
}
.win__check {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: var(--green);
  display: grid;
  place-items: center;
  margin: 4px auto 12px;
  box-shadow: 0 8px 22px rgba(3, 152, 85, 0.32);
  animation: win-pop 420ms var(--ease-snap);
}
@keyframes win-pop {
  from {
    transform: scale(0.6);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
.win__title {
  font-size: 26px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.win__sentence {
  margin: 6px 0 0;
  color: var(--ink-2);
  font-size: 14px;
  font-style: italic;
}
.win__stars {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin: 14px 0 4px;
  color: var(--line-2);
}
.win__stars svg.is-on {
  color: var(--gold);
  animation: star-in 380ms var(--ease-snap) both;
}
@keyframes star-in {
  from {
    transform: scale(0) rotate(-30deg);
  }
  to {
    transform: scale(1) rotate(0);
  }
}
.win__stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 14px;
}
.win__stat {
  background: var(--fill);
  border: 1px solid var(--line);
  border-radius: var(--r-btn);
  padding: 14px 8px;
}
.win__stat b {
  display: block;
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
}
.win__stat--gold {
  color: var(--orange);
}
.win__stat--azure {
  color: var(--azure);
}
.win__stat small {
  display: block;
  margin-top: 6px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}
.win__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 22px;
}
</style>
