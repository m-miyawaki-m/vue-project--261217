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
 * 他のプロジェクトへ持っていくときは、この配列を向こうのルーターの `routes` に足すだけでよい（docs/guides/porting.md）。
 * PoC なので顧客ストアはなく、`meta.feature`（別業務へ移るときの reset）も付けない。
 */
export const customerRoutes: RouteRecordRaw[] = [
  {
    path: '/customer/search',
    name: 'customer-search',
    component: () => import('./pages/search/index.vue'),
    meta: { title: '顧客検索', parent: 'home' },
  },
  {
    path: '/customer/list',
    name: 'customer-list',
    component: () => import('./pages/list/index.vue'),
    meta: { title: '顧客一覧', parent: 'customer-search' },
  },
  {
    path: '/customer/:id',
    name: 'customer-detail',
    component: () => import('./pages/detail/index.vue'),
    props: true,
    meta: { title: '顧客詳細', parent: 'customer-list' },
  },
]
