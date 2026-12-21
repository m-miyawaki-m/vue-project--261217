/**
 * ホーム（メニュー）画面のルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'

/** ホーム（メニュー）画面のルート。パスは `/home`。画面は遅延読み込み */
export const homeRoutes: RouteRecordRaw[] = [
  {
    path: '/home',
    name: 'home',
    component: () => import('./pages/index.vue'),
    meta: { title: 'メニュー' },
  },
]
