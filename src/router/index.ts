/**
 * ルーターの生成（方針書 3 章）。
 *
 * @packageDocumentation
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import { routes } from './routes'
import { installFeatureReset } from './featureReset'

/**
 * アプリのルーター。
 *
 * Capacitor でネイティブ化する前提のため hash 履歴（`#/home` の形）にしている。
 * 生成後に、業務が変わったらストアを reset する処理（{@link installFeatureReset}）を組み込む。
 */
// Capacitor でネイティブ化する前提のため hash 履歴（方針書 3 章）
export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

installFeatureReset(router)
