/**
 * 全ルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'
import { startRoutes } from '@/features/start/routes'
import { homeRoutes } from '@/features/home/routes'
import { scanRoutes } from '@/features/scan/routes'
import { linkRoutes } from '@/features/link/routes'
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
