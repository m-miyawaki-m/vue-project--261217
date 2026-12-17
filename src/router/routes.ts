/**
 * 全ルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'
import { startRoutes } from '@/pages/start/routes'
import { homeRoutes } from '@/pages/home/routes'
import { scanRoutes } from '@/pages/scan/routes'
import { linkRoutes } from '@/pages/link/routes'
import { customerRoutes } from '@/features/customer/routes'

/**
 * 全ルート定義。各画面・業務の routes.ts を集めるだけにする。
 *
 * 業務を追加するときは `features/<業務>/routes.ts` を作り、ここに 1 行足す。
 * 未定義のパスは最初の画面（`start`）へリダイレクトする。
 */
export const routes: RouteRecordRaw[] = [
  ...startRoutes,
  ...homeRoutes,
  ...scanRoutes,
  ...linkRoutes,
  ...customerRoutes,
  // 未定義のパスは最初の画面へ
  { path: '/:pathMatch(.*)*', redirect: { name: 'start' } },
]
