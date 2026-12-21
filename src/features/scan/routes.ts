/**
 * 読み取り画面のルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'

/** 読み取り画面のルート。パスは `/scan`（全業務共通の画面。`meta.common`）。画面は遅延読み込み */
export const scanRoutes: RouteRecordRaw[] = [
  {
    path: '/scan',
    name: 'scan',
    component: () => import('./pages/index.vue'),
    // 全業務共通の画面。業務を離れたとは見なさない（方針書 6.4）
    meta: { title: '読み取り', common: true },
  },
]
