/**
 * App（起動）画面のルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'

/** App（起動）画面のルート。パスは `/`（最初に表示する画面）。画面は遅延読み込み */
export const startRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'start',
    component: () => import('./AppStartPage.vue'),
    meta: { title: '業務アプリ' },
  },
]
