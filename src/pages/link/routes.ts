import type { RouteRecordRaw } from 'vue-router'

export const linkRoutes: RouteRecordRaw[] = [
  {
    path: '/link',
    name: 'link',
    component: () => import('./LinkPage.vue'),
    // 全業務共通の画面。業務を離れたとは見なさない（方針書 6.4）
    meta: { title: '紐づけ', common: true },
  },
]
