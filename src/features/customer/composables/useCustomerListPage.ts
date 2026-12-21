/**
 * 顧客一覧画面の画面ロジック（PoC。方針書 10 章）。
 *
 * ページの値は {@link CustomerListModel} 1 つにまとめる。検索ページから URL のクエリで受け取った条件で見本データを絞り込み、
 * カードで出す。押されたカードの詳細へ進む（ID は URL で渡す）。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { conditionFromQuery, matchesCondition } from '../condition'
import { customers } from '../sampleData'
import type { Customer, CustomerListModel } from '../types'

/**
 * 顧客一覧画面のロジック。
 *
 * @returns 表示に使う値と操作。
 * - `model` … ページのモデル（`condition`=受け取った条件、`rows`=絞り込んだ顧客、`fields`=カードの表示項目）
 * - `onSelect(item)` … カードが押されたとき。その顧客の詳細へ進む
 */
export function useCustomerListPage() {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()

  // 3. 算出
  /** ページのモデル（URL のクエリが変わると作り直す） */
  const model = computed<CustomerListModel>(() => {
    const condition = conditionFromQuery(route.query)
    return {
      condition,
      rows: customers.filter((c) => matchesCondition(c, condition)),
      fields: [
        { key: 'name', label: '氏名', role: 'title' },
        { key: 'kana', label: 'カナ', role: 'subtitle' },
        { key: 'id', label: '顧客ID' },
        { key: 'area', label: '地域' },
        { key: 'phone', label: '電話番号' },
        { key: 'lastVisit', label: '最終来店日' },
      ],
    }
  })

  // 4. 関数
  /**
   * カードが押されたとき: その顧客の詳細へ進む（ID は URL で渡す）。
   *
   * @param item - 押された顧客
   */
  function onSelect(item: Customer) {
    void router.push({ name: 'customer-detail', params: { id: item.id } })
  }

  // 6. return
  return { model, onSelect }
}
