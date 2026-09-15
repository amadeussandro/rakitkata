<script setup>
import { computed } from 'vue'

const props = defineProps({
  current: { type: Number, required: true }, // 1-based level number
  total: { type: Number, required: true },
  label: { type: String, default: '' },
})

const percent = computed(() => Math.round(((props.current - 1) / props.total) * 100 + 8))
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div class="progress">
    <div class="progress__meta meta">
      <span>{{ label || `Level ${pad(current)} dari ${total}` }}</span>
    </div>
    <div
      class="progress__bar"
      role="progressbar"
      :aria-valuenow="current"
      aria-valuemin="1"
      :aria-valuemax="total"
      :aria-label="`Level ${current} dari ${total}`"
    >
      <i :style="{ width: percent + '%' }" />
    </div>
  </div>
</template>

<style scoped>
.progress {
  flex: 0 0 auto;
  margin-top: 16px;
}
.progress__meta {
  font-size: 12px;
  color: var(--muted);
}
.progress__bar {
  height: 6px;
  border-radius: 999px;
  background: var(--fill-2);
  overflow: hidden;
  margin-top: 8px;
}
.progress__bar > i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--azure);
  transition: width 500ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
</style>
