/**
 * 顧客業務のストア（方針書 6.2）。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  createCustomerSearchInput,
  createCustomerSearchOpenGroups,
  type CustomerDetailView,
  type CustomerListItemView,
  type CustomerOptionsView,
  type CustomerSearchInput,
} from './types'

/**
 * 顧客業務のストア（方針書 6.2）。データの置き場所だけ: state ＋ 値を入れるだけの setter ＋ reset。
 * 通信・入力チェック・型変換はここに書かない。
 *
 * 検索条件と検索結果をここに置くので、一覧 → 検索・詳細 → 一覧と戻っても条件と結果が残る。
 * 別の業務へ移ると `reset()` が呼ばれて消える（方針書 6.4）。
 *
 * @returns ストア。メンバーは次のとおり。
 * - `searchInput` … 検索条件（画面で storeToRefs して v-model に直接使う）
 * - `openGroups` … 検索条件のアコーディオンで開いているグループ
 * - `listItems` … 検索結果（一覧カード）
 * - `searched` … 検索済みか（未検索と 0 件を区別する）
 * - `detail` … 表示中の詳細
 * - `options` … プルダウンの選択肢（未取得は null）
 * - `setListItems(items)` … 検索結果を置き、検索済みにする
 * - `setDetail(view)` … 詳細を置く（null で消す）
 * - `setOptions(view)` … 選択肢を置く
 * - `clearSearchInput()` … 検索条件だけを初期値に戻す（検索画面の「クリア」）
 * - `reset()` … 全項目を初期値に戻す
 */
export const useCustomerStore = defineStore('customer', () => {
  // state
  /** 検索条件（画面で storeToRefs して v-model に直接使う） */
  const searchInput = ref<CustomerSearchInput>(createCustomerSearchInput())
  /** 検索条件のアコーディオンで開いているグループ */
  const openGroups = ref<string[]>(createCustomerSearchOpenGroups())
  /** 検索結果（一覧カード） */
  const listItems = ref<CustomerListItemView[]>([])
  /** 検索済みか（未検索と 0 件を区別する） */
  const searched = ref(false)
  /** 選択中の詳細 */
  const detail = ref<CustomerDetailView | null>(null)
  /** プルダウンの選択肢 */
  const options = ref<CustomerOptionsView | null>(null)

  // setter（値を入れるだけ）
  /**
   * 検索結果を置き、検索済みにする。
   *
   * @param items - 一覧カード
   */
  function setListItems(items: CustomerListItemView[]) {
    listItems.value = items
    searched.value = true
  }
  /**
   * 詳細を置く。
   *
   * @param view - 詳細（null で消す）
   */
  function setDetail(view: CustomerDetailView | null) {
    detail.value = view
  }
  /**
   * プルダウンの選択肢を置く。
   *
   * @param view - 選択肢一式
   */
  function setOptions(view: CustomerOptionsView) {
    options.value = view
  }
  /** 検索条件だけを初期値に戻す */
  function clearSearchInput() {
    searchInput.value = createCustomerSearchInput()
  }

  /** 別の業務へ移るときに呼ばれる（方針書 6.4）。全項目を初期値に戻す */
  function reset() {
    searchInput.value = createCustomerSearchInput()
    openGroups.value = createCustomerSearchOpenGroups()
    listItems.value = []
    searched.value = false
    detail.value = null
    options.value = null
  }

  return {
    searchInput,
    openGroups,
    listItems,
    searched,
    detail,
    options,
    setListItems,
    setDetail,
    setOptions,
    clearSearchInput,
    reset,
  }
})
