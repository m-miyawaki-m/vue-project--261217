import type { RouteRecordRaw } from 'vue-router'

export const startRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'start',
    component: () => import('./AppStartPage.vue'),
    meta: { title: '業務アプリ' },
  },
]
