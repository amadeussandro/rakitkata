import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LevelSelectView from '../views/LevelSelectView.vue'
import GameView from '../views/GameView.vue'
import { getLevel } from '../data/levels'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/levels', name: 'levels', component: LevelSelectView },
    {
      path: '/game/:levelId',
      name: 'game',
      component: GameView,
      props: true,
      beforeEnter: (to) => (getLevel(to.params.levelId) ? true : { name: 'levels' }),
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
