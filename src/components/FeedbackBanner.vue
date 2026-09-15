<script setup>
defineProps({
  kind: { type: String, default: '' }, // '' | ok | err | info
  message: { type: String, default: '' },
})
</script>

<template>
  <div class="fb" :class="[kind && 'fb--' + kind, { 'fb--show': !!kind }]" role="status" aria-live="polite">
    <template v-if="kind === 'ok'">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m5 13 4 4 10-11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </template>
    <template v-else-if="kind === 'err'">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" />
        <path d="M12 8v5M12 16.3v.4" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" />
      </svg>
    </template>
    <template v-else-if="kind === 'info'">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M9 18h6M10 21h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.3 2.2h4.6c.2-.9.7-1.7 1.3-2.2A6 6 0 0 0 12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      </svg>
    </template>
    <span v-html="message" />
  </div>
</template>

<style scoped>
.fb {
  flex: 0 0 auto;
  margin-top: 0;
  border-radius: var(--r-btn);
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 13.5px;
  height: 0;
  overflow: hidden;
  opacity: 0;
  transition: height 250ms ease, opacity 250ms ease, margin 250ms ease;
}
.fb--show {
  height: 46px;
  opacity: 1;
  margin-top: 14px;
}
.fb--ok {
  background: var(--green-tint);
  color: var(--green);
}
.fb--err {
  background: var(--red-tint);
  color: var(--red);
}
.fb--info {
  background: var(--azure-tint);
  color: var(--azure);
}
.fb :deep(b) {
  font-weight: 800;
}
.fb :deep(.sep) {
  opacity: 0.4;
  margin: 0 2px;
}
</style>
