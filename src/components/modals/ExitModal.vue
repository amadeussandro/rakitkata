<script setup>
import BaseModal from './BaseModal.vue'

defineProps({ open: { type: Boolean, default: false } })
defineEmits(['close', 'confirm'])
</script>

<template>
  <BaseModal :open="open" labelled-by="exit-title" @close="$emit('close')">
    <div class="exit">
      <h3 id="exit-title" class="headline exit__title">Keluar dari permainan?</h3>
      <p class="exit__body">Progress level ini akan hilang.</p>
      <div class="exit__actions">
        <button class="btn btn-primary btn-block" type="button" @click="$emit('close')">Lanjut bermain</button>
        <button class="btn btn-danger btn-block" type="button" @click="$emit('confirm')">Keluar</button>
      </div>
    </div>
  </BaseModal>
</template>

<style scoped>
.exit {
  text-align: center;
}
.exit__title {
  font-size: 22px;
}
.exit__body {
  margin: 8px 0 0;
  color: var(--ink-2);
  font-size: 14px;
}
.exit__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 22px;
}
</style>
