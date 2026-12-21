/**
 * 顧客検索画面の画面ロジック（PoC。方針書 9 章）。
 *
 * ページの値は {@link CustomerSearchModel} 1 つにまとめ、子の CustomerConditionForm に v-model で渡す。
 * 「検索」で条件を URL のクエリにして一覧へ進む。一覧の「検索」で戻ってきたときは、クエリから条件を戻す。
 * 他のプロジェクトへ持っていけるように vue と vue-router だけを使う（読み取り結果を欄に戻す処理はデータ層を分けるときに足す）。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { conditionFromQuery, conditionToQuery, emptyCondition } from '../condition'
import { areas, staffs } from '../sampleData'
import type { CustomerSearchModel } from '../types'

/**
 * 顧客検索画面のロジック。
 *
 * @returns 表示に使う値と操作。
 * - `model` … ページのモデル（`condition`=検索条件、`openGroups`=開いているグループ）
 * - `areas` / `staffs` … 地域・担当者の選択肢（見本データ）
 * - `onClear()` … フッターの「クリア」。条件を初期値に戻す
 * - `onSearch()` … フッターの「検索」。条件をクエリにして一覧へ進む
 * - `onScanCode()` … 顧客コード欄の読み取りアイコン。読み取り画面へ進む（PoC なので値は戻さない）
 */
export function useCustomerSearchPage() {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()

  // 2. 状態
  /** ページのモデル（条件は URL のクエリから戻す。最初は「基本条件」だけ開く） */
  const model = ref<CustomerSearchModel>({ condition: conditionFromQuery(route.query), openGroups: ['basic'] })

  // 4. 関数
  /** クリア: 条件を初期値に戻す */
  function onClear() {
    model.value.condition = emptyCondition()
  }

  /** 検索: 条件を URL のクエリにして一覧へ進む */
  function onSearch() {
    void router.push({ name: 'customer-list', query: conditionToQuery(model.value.condition) })
  }

  /** 顧客コードの読み取り: 読み取り画面へ進む（PoC なので読み取った値は欄に戻さない） */
  function onScanCode() {
    void router.push({ name: 'scan', query: { modes: 'barcode,qr,ocr', title: '顧客コードの読み取り' } })
  }

  // 6. return
  return { model, areas, staffs, onClear, onSearch, onScanCode }
}
