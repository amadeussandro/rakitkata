<script setup>
/**
 * The signature component. One tile renders in four modes:
 *  - word        : an interactive tile (drag primary, tap/keyboard fallback)
 *  - source      : the dragged tile's original node, collapsed but kept alive
 *  - placeholder : the azure gap that shows where the drop will land
 *  - ghost       : the floating copy that follows the pointer
 */
const props = defineProps({
  word: { type: Object, default: null }, // { id, text }
  type: { type: String, default: 'word' }, // word | source | placeholder | ghost
  zone: { type: String, default: '' },
  result: { type: String, default: '' }, // '' | correct | wrong
  hint: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  position: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  size: { type: Object, default: null }, // { w, h } for placeholder / ghost
})

const emit = defineEmits(['pointerdown', 'activate', 'nudge'])

function onClick(e) {
  // Pointer taps are resolved by the drag engine (pointerup). Only keyboard
  // and assistive-tech "clicks" (detail === 0) reach the fallback here.
  if (e.detail === 0) emit('activate', props.word.id)
}

function onKeydown(e) {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    emit('nudge', props.word.id, -1)
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault()
    emit('nudge', props.word.id, 1)
  }
}

function ariaLabel() {
  if (!props.word) return ''
  const where =
    props.zone === 'sentence'
      ? `kata ke-${props.position + 1} dari ${props.total} di kalimat`
      : 'di bank kata'
  return `${props.word.text}, ${where}`
}
</script>

<template>
  <div
    v-if="type === 'placeholder'"
    class="tile tile--placeholder"
    :style="size ? { width: size.w + 'px', height: size.h + 'px' } : null"
    aria-hidden="true"
  />

  <div
    v-else-if="type === 'ghost'"
    class="tile tile--ghost"
    :style="size ? { width: size.w + 'px', height: size.h + 'px' } : null"
    aria-hidden="true"
  >
    <span class="tile__text">{{ word?.text }}</span>
  </div>

  <button
    v-else
    type="button"
    class="tile tile--word"
    :class="{
      'tile--source': type === 'source',
      'tile--correct': result === 'correct',
      'tile--wrong': result === 'wrong',
      'tile--hint': hint,
      'tile--disabled': disabled,
    }"
    :data-word-id="word.id"
    :aria-label="ariaLabel()"
    :aria-disabled="disabled || null"
    :tabindex="type === 'source' ? -1 : 0"
    @pointerdown="emit('pointerdown', $event, { id: word.id, zone })"
    @click="onClick"
    @keydown="onKeydown"
  >
    <span class="tile__text">{{ word.text }}</span>
  </button>
</template>

<style>
.tile {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 12px 18px 12px 26px;
  border-radius: var(--r-tile);
  font-family: var(--sans);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.005em;
  line-height: 1.2;
  color: var(--ink);
  white-space: nowrap;
  background: var(--surface);
  border: 1px solid var(--line-2);
  box-shadow: var(--tile-shadow), var(--tile-top);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
  transition:
    transform var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-fast) ease,
    background 200ms ease,
    border-color 200ms ease,
    color 200ms ease;
}

/* grip affordance: signals "draggable" at rest */
.tile::before {
  content: '';
  position: absolute;
  left: 9px;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background:
    radial-gradient(circle 1.4px at 1px 3px, var(--faint) 99%, transparent),
    radial-gradient(circle 1.4px at 1px 9px, var(--faint) 99%, transparent),
    radial-gradient(circle 1.4px at 1px 15px, var(--faint) 99%, transparent);
  background-repeat: no-repeat;
  opacity: 0.55;
}

.tile--word:active {
  transform: scale(0.97);
}
.tile--word:focus-visible {
  outline: 2px solid var(--azure);
  outline-offset: 2px;
}

/* --- source: the original node, kept in the DOM but out of layout --- */
.tile--source {
  position: absolute !important;
  width: 0 !important;
  height: 0 !important;
  min-height: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  opacity: 0;
  overflow: hidden;
  pointer-events: none;
  transition: none;
}

/* --- placeholder: the live insertion indicator --- */
.tile--placeholder {
  background: var(--azure-tint);
  border: 1.5px dashed var(--azure);
  box-shadow: none;
  padding: 0;
  min-height: 48px;
}
.tile--placeholder::before {
  display: none;
}

/* --- ghost: floats under the finger --- */
.tile--ghost {
  position: fixed;
  z-index: 1000;
  left: 0;
  top: 0;
  margin: 0;
  pointer-events: none;
  cursor: grabbing;
  border-color: var(--azure-tint-2);
  box-shadow: var(--lift-shadow), var(--tile-top);
  transform: scale(1.06) rotate(-1.5deg);
  transform-origin: center;
  will-change: transform, left, top;
  transition: box-shadow 120ms ease;
}
.tile--ghost.is-snapping {
  transform: scale(1) rotate(0deg);
  box-shadow: var(--tile-shadow), var(--tile-top);
  transition:
    left 200ms var(--ease-snap),
    top 200ms var(--ease-snap),
    transform 200ms var(--ease-snap),
    box-shadow 200ms ease;
}

/* --- results --- */
.tile--correct {
  background: var(--green);
  border-color: var(--green);
  color: #fff;
  box-shadow: 0 2px 6px rgba(3, 152, 85, 0.28), var(--tile-top);
  cursor: default;
}
.tile--correct::before {
  background:
    radial-gradient(circle 1.4px at 1px 3px, rgba(255, 255, 255, 0.7) 99%, transparent),
    radial-gradient(circle 1.4px at 1px 9px, rgba(255, 255, 255, 0.7) 99%, transparent),
    radial-gradient(circle 1.4px at 1px 15px, rgba(255, 255, 255, 0.7) 99%, transparent);
}
.tile--wrong {
  border-color: var(--red);
  color: var(--red);
  box-shadow: 0 0 0 2px var(--red-tint), var(--tile-shadow);
}
.tile--hint {
  border-color: var(--azure);
  box-shadow: 0 0 0 3px var(--azure-tint), var(--tile-shadow);
  animation: tile-hint-pulse 1s ease infinite;
}
@keyframes tile-hint-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 3px var(--azure-tint), var(--tile-shadow);
  }
  50% {
    box-shadow: 0 0 0 7px transparent, var(--tile-shadow);
  }
}
.tile--disabled:not(.tile--correct) {
  opacity: 0.55;
  cursor: default;
}

/* --- TransitionGroup hooks (neighbour movement) --- */
.tiles-move {
  transition: transform var(--dur-move) var(--ease-out) !important;
}
.tiles-enter-active {
  transition: transform 220ms var(--ease-snap), opacity 220ms ease;
}
.tiles-enter-from {
  transform: scale(0.85);
  opacity: 0;
}
.tiles-leave-active {
  position: absolute;
  transition: none;
  opacity: 0;
}
</style>
<style>
/* The placeholder must appear instantly when it hops between zones. */
.tile--placeholder.tiles-enter-active {
  transition: none;
}
.tile--placeholder.tiles-enter-from {
  transform: none;
  opacity: 1;
}
</style>
