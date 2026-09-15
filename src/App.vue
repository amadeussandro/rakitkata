<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="shell">
    <RouterView v-slot="{ Component }">
      <Transition name="route" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </div>
</template>
