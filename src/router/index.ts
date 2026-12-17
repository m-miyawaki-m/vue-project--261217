import { createRouter, createWebHashHistory } from 'vue-router'
import { routes } from './routes'
import { installFeatureReset } from './featureReset'

// Capacitor でネイティブ化する前提のため hash 履歴（方針書 3 章）
export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

installFeatureReset(router)
