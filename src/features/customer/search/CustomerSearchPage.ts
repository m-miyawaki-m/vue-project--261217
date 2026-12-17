import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import type { FooterItem } from '@/layouts/PageFooter'
import { homeItem } from '@/layouts/footerPresets'
import { isEmpty, isFilled, rules, type Rule } from '@/shared/rules'
import { openScan, useScanResult } from '@/shared/scan/useScan'
import { getCustomerOptions, searchCustomers } from '../api'
import { useCustomerStore } from '../store'
import type { CustomerSearchInput } from '../types'

/** 検索条件のグループ定義（4 項目まで／グループ。方針書 9.1） */
export const conditionGroups = [
  { value: 'basic', title: '基本条件', keys: ['code', 'name', 'kana', 'area'] },
  { value: 'detail', title: '詳細条件', keys: ['activeOnly', 'lastVisitFrom', 'lastVisitTo', 'staff'] },
] as const satisfies readonly { value: string; title: string; keys: readonly (keyof CustomerSearchInput)[] }[]

type GroupValue = (typeof conditionGroups)[number]['value']

/** 顧客コードの読み取り結果の受け取り先 */
const SCAN_TARGET = 'customer-search.code'

const NAME_MAX = 50
const CODE_MAX = 20

/** 入力欄の id（入力チェック NG の項目から、開くグループを探すのに使う） */
export const fieldId = (key: keyof CustomerSearchInput) => `customer-search-${key}`

/** 日付を 'YYYYMMDD' にそろえる（大小比較用） */
const toSortable = (text: string) => text.replaceAll(/[-/]/g, '')

export function useCustomerSearchPage() {
  // 1. 依存
  const router = useRouter()
  const store = useCustomerStore()
  // 入力条件はストアの Input をそのまま v-model に使う（方針書 6.3）
  const { searchInput: condition, openGroups, options } = storeToRefs(store)

  // 2. 状態
  const form = ref<VForm>()
  const loading = ref(false)

  // 3. 算出
  const areas = computed(() => options.value?.areas ?? [])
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
  /** 最終来店日の「まで」が「から」より前になっていないか */
  function dateOrder(value: unknown): true | string {
    const from = condition.value.lastVisitFrom
    if (isEmpty(value) || isEmpty(from)) return true
    return toSortable(String(value)) >= toSortable(from) || '「から」以降の日付を入力してください'
  }

  /** 入力チェック NG の項目があるグループを開く（閉じたグループの NG に気づけるように） */
  function openErrorGroups(errorIds: (string | number)[]) {
    const groups = conditionGroups
      .filter((g) => g.keys.some((k) => errorIds.includes(fieldId(k))))
      .map((g) => g.value)
    openGroups.value = [...new Set([...openGroups.value, ...groups])]
  }

  function onClear() {
    store.clearSearchInput()
    form.value?.resetValidation()
  }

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

  function onScanCode() {
    openScan({ modes: ['barcode', 'qr', 'ocr'], target: SCAN_TARGET, title: '顧客コードの読み取り' })
  }

  async function loadOptions() {
    if (options.value) return
    const result = await getCustomerOptions()
    if (result.ok) store.setOptions(result.data)
  }

  // 5. ライフサイクル・受け取り
  useScanResult(SCAN_TARGET, (result) => {
    condition.value.code = result.items[0]?.value ?? ''
  })
  onMounted(loadOptions)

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
