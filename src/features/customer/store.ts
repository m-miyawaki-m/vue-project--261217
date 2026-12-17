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
  function setListItems(items: CustomerListItemView[]) {
    listItems.value = items
    searched.value = true
  }
  function setDetail(view: CustomerDetailView | null) {
    detail.value = view
  }
  function setOptions(view: CustomerOptionsView) {
    options.value = view
  }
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
