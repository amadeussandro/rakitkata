<script setup>
import kompasLogo from '../images/kompaslogo.svg'

defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  back: { type: [String, Object], default: null }, // route location
})
</script>

<template>
  <header class="app-header">
    <RouterLink v-if="back" :to="back" class="icon-btn" aria-label="Kembali">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </RouterLink>
    <RouterLink v-else :to="{ name: 'home' }" class="brand" aria-label="Kompas — ke beranda">
      <img :src="kompasLogo" alt="Kompas" class="brand__logo" />
    </RouterLink>

    <div v-if="title" class="app-header__text">
      <h2 class="app-header__title">{{ title }}</h2>
      <div v-if="subtitle" class="meta">{{ subtitle }}</div>
    </div>

    <slot name="right" />
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px 0;
  flex: 0 0 auto;
}
.brand {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  padding: 4px 0;
}
.brand__logo {
  height: 22px;
  width: auto;
  display: block;
}
.app-header__text {
  min-width: 0;
}
.app-header__title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.2;
}
.icon-btn {
  text-decoration: none;
}
</style>
