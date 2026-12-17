import type { RouteRecordRaw } from 'vue-router'

export const customerRoutes: RouteRecordRaw[] = [
  {
    path: '/customer/search',
    name: 'customer-search',
    component: () => import('./search/CustomerSearchPage.vue'),
    meta: { feature: 'customer', title: '顧客検索', parent: 'home' },
  },
  {
    path: '/customer/list',
    name: 'customer-list',
    component: () => import('./list/CustomerListPage.vue'),
    meta: { feature: 'customer', title: '顧客一覧', parent: 'customer-search' },
  },
  {
    path: '/customer/:id',
    name: 'customer-detail',
    component: () => import('./detail/CustomerDetailPage.vue'),
    props: true,
    meta: { feature: 'customer', title: '顧客詳細', parent: 'customer-list' },
  },
]
