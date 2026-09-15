<script setup>
import { ref } from 'vue'
import WordTile from './WordTile.vue'

/**
 * The HERO zone: where the sentence is built.
 * Receives an already-resolved display list from the drag engine
 * (words + collapsed source + placeholder) and renders it with FLIP moves.
 */
defineProps({
  items: { type: Array, required: true },
  wordById: { type: Function, required: true },
  wordCount: { type: Number, default: 0 },
  flags: { type: Array, default: () => [] }, // per position: true/false after a check
  status: { type: String, default: 'playing' }, // playing | solved
  hot: { type: Boolean, default: false }, // pointer currently over this zone
  shake: { type: Boolean, default: false },
  hintWordId: { type: String, default: null },
  ghostSize: { type: Object, default: null },
  interactive: { type: Boolean, default: true },
})

const emit = defineEmits(['tile-pointerdown', 'tile-activate', 'tile-nudge'])

const el = ref(null)
defineExpose({ el })

function resultFor(flags, index) {
  if (!flags.length) return ''
  return flags[index] ? 'correct' : 'wrong'
}
</script>

<template>
  <section class="build" aria-labelledby="build-label">
    <div id="build-label" class="meta build__label">Kalimatmu</div>
    <div
      ref="el"
      class="track"
      :class="{
        'track--has-tiles': items.length > 0,
        'track--active': items.length > 0 && status === 'playing',
        'track--hot': hot,
        'track--correct': status === 'solved',
        'track--shake': shake,
      }"
      role="list"
      aria-label="Area menyusun kalimat"
    >
      <div class="track__empty" aria-hidden="true">
        <div class="track__slots">
          <span v-for="n in wordCount" :key="n" class="track__slot" />
        </div>
        <p>Tarik kata ke sini, lalu geser untuk mengatur urutannya.</p>
      </div>

      <TransitionGroup name="tiles">
        <WordTile
          v-for="(item, i) in items"
          :key="item.key"
          :type="item.type"
          :word="item.id ? wordById(item.id) : null"
          zone="sentence"
          :position="i"
          :total="items.length"
          :result="item.type === 'word' ? resultFor(flags, i) : ''"
          :hint="item.id === hintWordId"
          :disabled="!interactive"
          :size="item.type === 'placeholder' ? ghostSize : null"
          @pointerdown="(e, meta) => emit('tile-pointerdown', e, meta)"
          @activate="(id) => emit('tile-activate', id)"
          @nudge="(id, d) => emit('tile-nudge', id, d)"
        />
      </TransitionGroup>
    </div>
  </section>
</template>

<style scoped>
.build {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  margin-top: 16px;
}
.build__label {
  margin: 0 2px 8px;
}

.track {
  position: relative;
  flex: 1 1 auto;
  min-height: 150px;
  border-radius: var(--r-card);
  background: var(--fill);
  border: 1.5px solid var(--line);
  box-shadow: inset 0 2px 6px rgba(42, 42, 42, 0.05);
  padding: 18px 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-content: flex-start;
  overflow-y: auto;
  transition:
    border-color 250ms ease,
    background 250ms ease,
    box-shadow 250ms ease;
}
.track--active {
  border-color: var(--azure-tint-2);
  background: var(--surface);
}
.track--hot {
  border-color: var(--azure);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--azure-tint-2), inset 0 2px 6px rgba(42, 42, 42, 0.04);
}
.track--correct {
  border-color: var(--green);
  background: var(--green-tint);
  box-shadow: inset 0 0 0 2px rgba(3, 152, 85, 0.12);
}
.track--shake {
  animation: track-shake 400ms ease;
}
@keyframes track-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-6px);
  }
  40% {
    transform: translateX(6px);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(3px);
  }
}

.track__empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  padding: 0 24px;
  transition: opacity 200ms ease;
}
.track--has-tiles .track__empty {
  opacity: 0;
}
.track__slots {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
}
.track__slot {
  height: 44px;
  width: 64px;
  border-radius: var(--r-tile);
  border: 1.5px dashed var(--line-2);
}
.track__empty p {
  margin: 0;
  font-size: 13px;
  color: var(--faint);
  font-weight: 600;
  text-align: center;
}
</style>
