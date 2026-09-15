<script setup>
import { computed } from "vue";
import AppHeader from "../components/AppHeader.vue";
import { useProgress } from "../composables/useProgress";
import { TOTAL_LEVELS } from "../data/levels";

const { progress, completedCount, currentLevel, isAllCompleted } =
  useProgress();

const percent = computed(() =>
  Math.round((completedCount.value / TOTAL_LEVELS) * 100),
);
const pad = (n) => String(n).padStart(2, "0");

const playTo = computed(() =>
  currentLevel.value
    ? { name: "game", params: { levelId: currentLevel.value.id } }
    : { name: "levels" },
);
const playLabel = computed(() => {
  if (isAllCompleted.value) return "Lihat level";
  if (completedCount.value > 0)
    return `Lanjutkan · Level ${pad(currentLevel.value.id)}`;
  return "Mulai bermain";
});
</script>

<template>
  <main class="home">
    <AppHeader />

    <section class="home__hero">
      <div class="eyebrow">Teka-teki kalimat</div>
      <h1 class="headline home__title">Susun Kata</h1>
      <p class="home__lede">Susun kata menjadi kalimat yang benar.</p>

      <div class="home__demo" aria-hidden="true">
        <span class="demo-tile demo-tile--ghost">kampus</span>
        <span class="demo-tile">saya</span>
        <span class="demo-tile">pergi</span>
        <span class="demo-tile demo-tile--gap" />
        <span class="demo-tile">ke</span>
      </div>
    </section>

    <section class="home__progress card" aria-labelledby="home-progress">
      <div class="home__progress-head">
        <h2 id="home-progress" class="home__progress-title">Perjalananmu</h2>
        <span class="meta tnum"
          >{{ completedCount }} / {{ TOTAL_LEVELS }} level</span
        >
      </div>
      <div
        class="home__bar"
        role="progressbar"
        :aria-valuenow="completedCount"
        aria-valuemin="0"
        :aria-valuemax="TOTAL_LEVELS"
      >
        <i :style="{ width: percent + '%' }" />
      </div>
      <div class="home__stats">
        <div class="home__stat">
          <b class="tnum">{{ progress.totalScore }}</b>
          <small>Skor</small>
        </div>
        <div class="home__stat">
          <b class="tnum">x{{ progress.bestCombo }}</b>
          <small>Best combo</small>
        </div>
        <div class="home__stat">
          <b class="tnum">{{ completedCount }}</b>
          <small>Selesai</small>
        </div>
      </div>
    </section>

    <div class="home__cta">
      <RouterLink :to="playTo" class="btn btn-primary btn-block">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M7 5.5v13a1 1 0 0 0 1.53.85l10.5-6.5a1 1 0 0 0 0-1.7L8.53 4.65A1 1 0 0 0 7 5.5Z"
          />
        </svg>
        {{ playLabel.toUpperCase() }}
      </RouterLink>
      <RouterLink :to="{ name: 'levels' }" class="btn btn-ghost btn-block"
        >Pilih level</RouterLink
      >
    </div>

    <p class="home__foot meta">Kompas Interactive Games</p>
  </main>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  overflow-y: auto;
}
.home__hero {
  padding: 28px 22px 0;
}
.home__title {
  font-size: 54px;
  line-height: 0.95;
  margin-top: 10px;
}
.home__lede {
  margin: 14px 0 0;
  font-size: 15.5px;
  line-height: 1.5;
  color: var(--ink-2);
  max-width: 30ch;
}

/* static illustration of the mechanic */
.home__demo {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
  padding: 16px;
  border-radius: var(--r-card);
  background: var(--fill);
  border: 1.5px solid var(--line);
  position: relative;
}
.demo-tile {
  display: inline-flex;
  align-items: center;
  min-height: 42px;
  padding: 0 16px;
  border-radius: var(--r-tile);
  background: var(--surface);
  border: 1px solid var(--line-2);
  box-shadow: var(--tile-shadow);
  font-weight: 700;
  font-size: 15px;
}
.demo-tile--gap {
  width: 72px;
  background: var(--azure-tint);
  border: 1.5px dashed var(--azure);
  box-shadow: none;
}
.demo-tile--ghost {
  position: absolute;
  right: 22px;
  top: -18px;
  transform: rotate(-3deg);
  box-shadow: var(--lift-shadow);
  border-color: var(--azure-tint-2);
  z-index: 1;
}

.home__progress {
  margin: 22px 18px 0;
  padding: 18px;
}
.home__progress-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.home__progress-title {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
}
.home__bar {
  height: 6px;
  border-radius: 999px;
  background: var(--fill-2);
  overflow: hidden;
  margin-top: 12px;
}
.home__bar > i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--azure);
  transition: width 500ms ease;
}
.home__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 14px;
}
.home__stat {
  background: var(--fill);
  border: 1px solid var(--line);
  border-radius: var(--r-btn);
  padding: 10px 8px;
  text-align: center;
}
.home__stat b {
  display: block;
  font-size: 18px;
  font-weight: 800;
  line-height: 1;
}
.home__stat small {
  display: block;
  margin-top: 5px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.home__cta {
  margin: auto 18px 0;
  padding-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.home__cta .btn {
  text-decoration: none;
}
.home__foot {
  text-align: center;
  margin: 16px 0 0;
}
</style>
