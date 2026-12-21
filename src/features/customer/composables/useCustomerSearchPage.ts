/**
 * 顧客検索画面の画面ロジック（方針書 9 章）。
 *
 * @packageDocumentation
 */
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import type { FooterItem } from '@/layouts/MainLayout/types'
import { homeItem } from '@/layouts/MainLayout/footerPresets'
import { isEmpty, isFilled, rules, type Rule } from '@/shared/rules'
import { openScan, useScanResult } from '@/shared/scan/useScan'
import { getCustomerOptions, searchCustomers } from '../api'
import { useCustomerStore } from '../store'
import type { CustomerSearchInput } from '../types'

/**
 * 検索条件のグループ定義（4 項目まで／グループ。方針書 9.1）。
 *
 * 画面のアコーディオンはこの順に並ぶ。`value` は開閉状態（ストアの openGroups）の値、
 * `keys` はそのグループに入る入力項目（入力済み件数の集計と、入力チェック NG のグループを開くのに使う）。
 */
export const conditionGroups = [
  { value: 'basic', title: '基本条件', keys: ['code', 'name', 'kana', 'area'] },
  { value: 'detail', title: '詳細条件', keys: ['activeOnly', 'lastVisitFrom', 'lastVisitTo', 'staff'] },
] as const satisfies readonly { value: string; title: string; keys: readonly (keyof CustomerSearchInput)[] }[]

/** グループの値（'basic' | 'detail'） */
type GroupValue = (typeof conditionGroups)[number]['value']

/** 顧客コードの読み取り結果の受け取り先 */
const SCAN_TARGET = 'customer-search.code'

/** 氏名・カナの最大文字数 */
const NAME_MAX = 50
/** 顧客コードの最大文字数 */
const CODE_MAX = 20

/**
 * 入力欄の id（入力チェック NG の項目から、開くグループを探すのに使う）。
 *
 * @param key - 入力項目名
 * @returns 入力欄の id（`customer-search-<項目名>`）
 */
export const fieldId = (key: keyof CustomerSearchInput) => `customer-search-${key}`

/** 日付を 'YYYYMMDD' にそろえる（大小比較用） */
const toSortable = (text: string) => text.replaceAll(/[-/]/g, '')

/**
 * 顧客検索画面のロジック。
 *
 * - 入力条件はストアの Input をそのまま v-model に使う（一覧から戻っても条件が残る。方針書 6.3）。
 * - 「検索」で入力チェックし、NG があれば該当グループを開いて止める。OK なら検索して結果をストアに入れ、一覧へ進む。
 * - 顧客コードは読み取り画面（バーコード／QR／文字）からも入力できる。
 * - プルダウンの選択肢は画面表示時に 1 回だけ取得する（ストアにあれば取得しない）。
 *
 * @returns 表示に使う値と操作。
 * - `form` … フォームの参照（入力チェックに使う）
 * - `condition` … 検索条件（v-model 先）
 * - `openGroups` … 開いているグループ
 * - `areas` / `staffs` … 地区・担当者の選択肢
 * - `filledCounts` … グループごとの入力済み件数（閉じた見出しに「n 件入力中」と出す）
 * - `fieldRules` … 項目ごとの入力チェック
 * - `loading` … 検索中か
 * - `footerItems` … フッター項目（ホーム／クリア／検索）
 * - `onSearch()` … 検索する
 * - `onScanCode()` … 顧客コードの読み取り画面を開く
 */
export function useCustomerSearchPage() {
  // 1. 依存
  const router = useRouter()
  const store = useCustomerStore()
  // 入力条件はストアの Input をそのまま v-model に使う（方針書 6.3）
  const { searchInput: condition, openGroups, options } = storeToRefs(store)

  // 2. 状態
  /** フォームの参照（入力チェック validate / resetValidation に使う） */
  const form = ref<VForm>()
  /** 検索中か（二重押しを防ぎ、進捗バーと検索ボタンの処理中表示に使う） */
  const loading = ref(false)

  // 3. 算出
  /** 地区の選択肢（未取得なら空） */
  const areas = computed(() => options.value?.areas ?? [])
  /** 担当者の選択肢（未取得なら空） */
  const staffs = computed(() => options.value?.staffs ?? [])

  /** グループごとの入力済み件数（閉じた見出しに出す） */
  const filledCounts = computed(
    () =>
      Object.fromEntries(
        conditionGroups.map((g) => [g.value, g.keys.filter((k) => isFilled(condition.value[k])).length]),
      ) as Record<GroupValue, number>,
  )

  /** 項目ごとの入力チェック */
  const fieldRules: Readonly<Record<'code' | 'name' | 'kana' | 'lastVisitFrom' | 'lastVisitTo', Rule[]>> = {
    code: [rules.maxLength(CODE_MAX)],
    name: [rules.maxLength(NAME_MAX)],
    kana: [rules.maxLength(NAME_MAX), rules.katakana()],
    lastVisitFrom: [rules.date()],
    lastVisitTo: [rules.date(), dateOrder],
  }

  // 4. 関数
  /**
   * 最終来店日の「まで」が「から」より前になっていないか（どちらかが未入力なら OK）。
   *
   * @param value - 「まで」の入力値
   * @returns OK なら true、NG ならエラーメッセージ
   */
  function dateOrder(value: unknown): true | string {
    const from = condition.value.lastVisitFrom
    if (isEmpty(value) || isEmpty(from)) return true
    return toSortable(String(value)) >= toSortable(from) || '「から」以降の日付を入力してください'
  }

  /**
   * 入力チェック NG の項目があるグループを開く（閉じたグループの NG に気づけるように）。
   *
   * @param errorIds - NG の入力欄の id
   */
  function openErrorGroups(errorIds: (string | number)[]) {
    const groups = conditionGroups
      .filter((g) => g.keys.some((k) => errorIds.includes(fieldId(k))))
      .map((g) => g.value)
    openGroups.value = [...new Set([...openGroups.value, ...groups])]
  }

  /** クリア。検索条件を初期値に戻し、エラー表示も消す */
  function onClear() {
    store.clearSearchInput()
    form.value?.resetValidation()
  }

  /** 検索。入力チェック → 検索 → 結果をストアへ → 一覧へ */
  async function onSearch() {
    if (loading.value || !form.value) return
    const { valid, errors } = await form.value.validate()
    if (!valid) {
      openErrorGroups(errors.map((e) => e.id))
      return
    }
    loading.value = true
    const result = await searchCustomers(condition.value)
    loading.value = false
    if (!result.ok) return
    store.setListItems(result.data)
    router.push({ name: 'customer-list' })
  }

  /** 顧客コードの読み取り画面を開く */
  function onScanCode() {
    openScan({ modes: ['barcode', 'qr', 'ocr'], target: SCAN_TARGET, title: '顧客コードの読み取り' })
  }

  /** プルダウンの選択肢を取得する（取得済みなら何もしない） */
  async function loadOptions() {
    if (options.value) return
    const result = await getCustomerOptions()
    if (result.ok) store.setOptions(result.data)
  }

  // 5. ライフサイクル・受け取り
  /** 読み取り画面から戻ったとき: 顧客コードの読み取り結果（先頭の 1 件）を顧客コード欄に入れる */
  useScanResult(SCAN_TARGET, (result) => {
    condition.value.code = result.items[0]?.value ?? ''
  })
  /** 画面表示時: プルダウンの選択肢を取得する（ストアにあれば取得しない） */
  onMounted(loadOptions)

  /** フッター項目（ホーム／クリア／検索）。検索中は検索ボタンを処理中表示にする */
  const footerItems = computed<FooterItem[]>(() => [
    homeItem,
    { kind: 'action', icon: 'mdi-eraser', label: 'クリア', onClick: onClear },
    { kind: 'action', icon: 'mdi-magnify', label: '検索', emphasis: true, loading: loading.value, onClick: onSearch },
  ])

  // 6. return
  return {
    form,
    condition,
    openGroups,
    areas,
    staffs,
    filledCounts,
    fieldRules,
    loading,
    footerItems,
    onSearch,
    onScanCode,
  }
}
