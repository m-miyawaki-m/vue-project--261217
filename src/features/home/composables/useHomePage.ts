/**
 * ホーム（メニュー）画面の画面ロジック（方針書 3 章）。
 *
 * @packageDocumentation
 */
import { useRouter } from 'vue-router'
import { useNotify } from '@/shared/notify/useNotify'
import { menuItems, type MenuItem } from '../menuItems'

/**
 * ホーム（メニュー）画面のロジック。業務の一覧を出し、選ばれた業務の最初の画面へ遷移する。
 *
 * @returns 表示に使う値と操作。
 * - `menuItems` … メニューの定義（menuItems.ts）
 * - `onSelect(item)` … 業務を選んだとき。遷移先があれば遷移、なければ「○○は準備中です」を知らせる
 */
export function useHomePage() {
  // 1. 依存
  const router = useRouter()
  const notify = useNotify()

  // 4. 関数
  /** 業務を選ぶ。遷移先がない仮の業務は「準備中」を知らせるだけ */
  function onSelect(item: MenuItem) {
    if (item.to) {
      router.push(item.to)
    } else {
      notify.info(`${item.title}は準備中です`)
    }
  }

  // 6. return
  return { menuItems, onSelect }
}
