<script setup>
import { ref } from 'vue'
import WordTile from './WordTile.vue'

defineProps({
  items: { type: Array, required: true },
  wordById: { type: Function, required: true },
  remaining: { type: Number, default: 0 },
  hot: { type: Boolean, default: false },
  hintWordId: { type: String, default: null },
  ghostSize: { type: Object, default: null },
  interactive: { type: Boolean, default: true },
})

const emit = defineEmits(['tile-pointerdown', 'tile-activate'])

const el = ref(null)
defineExpose({ el })
</script>

<template>
  <section class="bank-wrap" aria-labelledby="bank-label">
    <div class="bank-wrap__head">
      <span id="bank-label" class="meta">Kata tersedia</span>
      <span class="meta tnum" aria-live="polite">{{ remaining ? remaining + ' kata' : '' }}</span>
    </div>
    <div
      ref="el"
      class="bank"
      :class="{ 'bank--hot': hot, 'bank--empty': items.length === 0 }"
      role="list"
      aria-label="Bank kata"
    >
      <TransitionGroup name="tiles">
        <WordTile
          v-for="(item, i) in items"
          :key="item.key"
          :type="item.type"
          :word="item.id ? wordById(item.id) : null"
          zone="bank"
          :position="i"
          :total="items.length"
          :hint="item.id === hintWordId"
          :disabled="!interactive"
          :size="item.type === 'placeholder' ? ghostSize : null"
          @pointerdown="(e, meta) => emit('tile-pointerdown', e, meta)"
          @activate="(id) => emit('tile-activate', id)"
        />
      </TransitionGroup>
      <span v-if="items.length === 0" class="bank__done" aria-hidden="true">Semua kata terpakai</span>
    </div>
  </section>
</template>

<style scoped>
.bank-wrap {
  flex: 0 0 auto;
  margin-top: 16px;
}
.bank-wrap__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0 2px 10px;
}
.bank {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 56px;
  align-content: flex-start;
  padding: 4px;
  border-radius: 14px;
  transition: background 200ms ease, box-shadow 200ms ease;
}
.bank--hot {
  background: var(--azure-tint);
  box-shadow: inset 0 0 0 1.5px var(--azure-tint-2);
}
.bank--empty {
  border: 1.5px dashed var(--line-2);
  justify-content: center;
  align-items: center;
}
.bank__done {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--faint);
}
</style>
