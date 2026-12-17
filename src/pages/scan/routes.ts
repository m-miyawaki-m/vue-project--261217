import type { RouteRecordRaw } from 'vue-router'

export const scanRoutes: RouteRecordRaw[] = [
  {
    path: '/scan',
    name: 'scan',
    component: () => import('./ScanPage.vue'),
    // 全業務共通の画面。業務を離れたとは見なさない（方針書 6.4）
    meta: { title: '読み取り', common: true },
  },
]
