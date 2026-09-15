<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'

/**
 * Bottom-sheet modal, scoped to the phone shell (position:absolute inside it).
 * Handles Escape, scrim dismissal (when allowed) and initial focus.
 */
const props = defineProps({
  open: { type: Boolean, default: false },
  labelledBy: { type: String, required: true },
  dismissible: { type: Boolean, default: true },
})

const emit = defineEmits(['close'])
const sheet = ref(null)

function onKey(e) {
  if (e.key === 'Escape' && props.dismissible) emit('close')
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      document.addEventListener('keydown', onKey)
      await nextTick()
      const first = sheet.value?.querySelector('button, [href], [tabindex]:not([tabindex="-1"])')
      first?.focus?.()
    } else {
      document.removeEventListener('keydown', onKey)
    }
  },
)

onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="sheet">
    <div v-if="open" class="scrim" @click.self="dismissible && emit('close')">
      <div ref="sheet" class="sheet card" role="dialog" aria-modal="true" :aria-labelledby="labelledBy">
        <div class="sheet__grabber" aria-hidden="true" />
        <slot />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.scrim {
  position: absolute;
  inset: 0;
  z-index: 40;
  background: rgba(42, 42, 42, 0.45);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.sheet {
  width: 100%;
  border-radius: 26px 26px 0 0;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  box-shadow: 0 -8px 32px rgba(42, 42, 42, 0.18);
  max-height: 88%;
  overflow-y: auto;
  border-bottom: none;
}
@media (min-width: 500px) {
  .sheet {
    border-radius: 26px 26px 32px 32px;
  }
}
.sheet__grabber {
  width: 40px;
  height: 5px;
  border-radius: 999px;
  background: var(--line-2);
  margin: 2px auto 16px;
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 250ms ease;
}
.sheet-enter-active .sheet,
.sheet-leave-active .sheet {
  transition: transform 320ms var(--ease-out);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from .sheet,
.sheet-leave-to .sheet {
  transform: translateY(100%);
}
</style>
