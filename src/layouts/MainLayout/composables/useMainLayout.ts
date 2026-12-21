/**
 * MainLayout（全画面共通のレイアウト。header / main / footer。方針書 4 章）の画面ロジック。型は ../types.ts。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import type { MainLayoutProps } from '../types'

/**
 * MainLayout のロジック。フッターを出すかどうかを決める（ヘッダー・フッターの中身はそれぞれの部品が持つ）。
 *
 * @param props - MainLayout の props
 * @returns 表示に使う値。
 * - `hasFooter` … フッター項目が 1 つ以上あるか（なければフッターを出さない）
 */
export function useMainLayout(props: MainLayoutProps) {
  // 3. 算出
  /** フッター項目が 1 つ以上あるか（なければフッターを出さない） */
  const hasFooter = computed(() => (props.footerItems?.length ?? 0) > 0)

  // 6. return
  return { hasFooter }
}
