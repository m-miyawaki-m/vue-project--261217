/**
 * 顧客業務のルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'

/**
 * 顧客業務のルート（検索 → 一覧 → 詳細）。
 *
 * | name | パス | 戻り先（meta.parent） |
 * | --- | --- | --- |
 * | `customer-search` | `/customer/search` | home |
 * | `customer-list` | `/customer/list` | customer-search |
 * | `customer-detail` | `/customer/:id`（id は props で渡す） | customer-list |
 *
 * どれも `meta.feature: 'customer'`。別の業務へ移ると顧客ストアが reset される。
 */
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
