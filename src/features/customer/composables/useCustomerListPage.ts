/**
 * 顧客一覧画面の画面ロジック（方針書 10 章）。
 *
 * @packageDocumentation
 */
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { FooterItem } from '@/layouts/MainLayout/types'
import { homeItem } from '@/layouts/MainLayout/footerPresets'
import { useCustomerStore } from '../store'
import type { CustomerListItemView } from '../types'
import { customerListFields } from '../listFields'

/**
 * 顧客一覧画面のロジック。ストアの検索結果をカードで出し、押されたカードの詳細へ進む。
 *
 * @remarks
 * 検索結果はストアに入っているので、一覧では通信しない（詳細から戻っても再検索しない）。
 *
 * @returns 表示に使う値と操作。
 * - `rows` … 検索結果（ストアの listItems）
 * - `searched` … 検索済みか（未検索で開かれたときの表示に使う）
 * - `fields` … カードの表示項目（listFields.ts）
 * - `footerItems` … フッター項目（ホーム／検索）
 * - `onSelect(item)` … カードが押されたとき。その顧客の詳細へ進む
 */
export function useCustomerListPage() {
  // 1. 依存
  const router = useRouter()
  // 検索結果はストアに入っているので、一覧では通信しない（詳細から戻っても再検索しない。方針書 6.2）
  const { listItems: rows, searched } = storeToRefs(useCustomerStore())

  // 4. 関数
  /**
   * カードが押されたとき: その顧客の詳細へ進む。
   *
   * @param item - 押されたカードの顧客
   */
  function onSelect(item: CustomerListItemView) {
    router.push({ name: 'customer-detail', params: { id: item.id } })
  }

  const footerItems: FooterItem[] = [
    homeItem,
    { kind: 'nav', icon: 'mdi-magnify', label: '検索', to: { name: 'customer-search' } },
  ]

  // 6. return
  return { rows, searched, fields: customerListFields, footerItems, onSelect }
}
