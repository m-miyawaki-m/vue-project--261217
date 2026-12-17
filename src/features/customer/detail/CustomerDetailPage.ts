import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import type { FooterItem } from '@/layouts/PageFooter'
import { homeItem } from '@/layouts/footerPresets'
import { useConfirm } from '@/composables/useConfirm'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { useNotify } from '@/composables/useNotify'
import { rules, type Rule } from '@/shared/rules'
import { getCustomerDetail, saveCustomerDetail } from '../api'
import { useCustomerStore } from '../store'
import { createCustomerDetailInput, type CustomerDetailInput, type CustomerDetailView } from '../types'

/** 表示する 1 行（項目名: 値） */
export interface DetailRow {
  readonly label: string
  readonly value: string
}

const MEMO_MAX = 200
const NONE = '-'
const DISCARD_MESSAGE = '変更を破棄しますか？'

/** 変更しない項目（表示モード・編集モードともにそのまま表示） */
function toFixedRows(view: CustomerDetailView): DetailRow[] {
  return [
    { label: '顧客ID', value: view.id },
    { label: '地域', value: view.area },
    { label: '住所', value: view.address },
    { label: '電話番号', value: view.phone },
    { label: '最終来店日', value: view.lastVisit },
    { label: '担当者', value: view.staffName },
  ]
}

export function useCustomerDetailPage(props: { id: string }) {
  // 1. 依存
  const store = useCustomerStore()
  const { options } = storeToRefs(store)
  const confirm = useConfirm()
  const notify = useNotify()

  // 2. 状態（編集中の値は画面だけで持つ。方針書 6.2）
  const mode = ref<'view' | 'edit'>('view')
  const form = ref<VForm>()
  const input = ref<CustomerDetailInput | null>(null)
  /** 編集開始時の値（元に戻す・変更の検知に使う） */
  const original = ref<CustomerDetailInput | null>(null)
  const saving = ref(false)

  // 3. 算出
  /** ストアの詳細が別の顧客のもの（前に開いた顧客）なら出さない */
  const view = computed(() => (store.detail?.id === props.id ? store.detail : null))
  const fixedRows = computed(() => (view.value ? toFixedRows(view.value) : []))
  const statuses = computed(() => options.value?.statuses ?? [])
  const isEditing = computed(() => mode.value === 'edit')
  const isDirty = computed(
    () => isEditing.value && JSON.stringify(input.value) !== JSON.stringify(original.value),
  )
  const title = computed(() => (isEditing.value ? '顧客詳細（編集中）' : '顧客詳細'))
  const fieldRules: Readonly<Record<'nextVisitDate' | 'memo', Rule[]>> = {
    nextVisitDate: [rules.date()],
    memo: [rules.maxLength(MEMO_MAX)],
  }

  // 4. 関数
  function backToView() {
    mode.value = 'view'
    input.value = null
    original.value = null
  }

  function onEdit() {
    if (!view.value) return
    original.value = createCustomerDetailInput(view.value)
    input.value = createCustomerDetailInput(view.value)
    mode.value = 'edit'
  }

  function onRevert() {
    if (!original.value) return
    input.value = structuredClone(original.value)
    form.value?.resetValidation()
  }

  async function onCancel() {
    if (isDirty.value && !(await confirm(DISCARD_MESSAGE, { kind: 'danger', okText: '破棄' }))) return
    backToView()
  }

  async function onSave() {
    if (saving.value || !form.value || !input.value) return
    const { valid } = await form.value.validate()
    if (!valid) return
    saving.value = true
    const result = await saveCustomerDetail(props.id, input.value)
    saving.value = false
    if (!result.ok) return // 失敗時は callApi が通知済み。入力を残して編集モードのまま
    store.setDetail(result.data)
    notify.success('保存しました')
    backToView()
  }

  function onCall() {
    const phone = view.value?.phone
    if (!phone || phone === NONE) return
    window.location.href = `tel:${phone}`
  }

  function onNotReady() {
    notify.info('準備中です')
  }

  async function load(id: string) {
    backToView()
    const result = await getCustomerDetail(id)
    if (result.ok) store.setDetail(result.data)
  }

  // 5. ライフサイクル
  useLeaveGuard(isDirty)
  onMounted(() => load(props.id))
  // 同じ画面のまま別の顧客に切り替わったとき（ルートの再利用）も読み直す
  watch(
    () => props.id,
    (id) => load(id),
  )

  const footerItems = computed<FooterItem[]>(() =>
    isEditing.value ? editFooter() : viewFooter(),
  )

  function viewFooter(): FooterItem[] {
    const noPhone = !view.value || view.value.phone === NONE
    return [
      homeItem,
      { kind: 'nav', icon: 'mdi-format-list-bulleted', label: '一覧', to: { name: 'customer-list' } },
      { kind: 'action', icon: 'mdi-pencil', label: '編集', emphasis: true, disabled: !view.value, onClick: onEdit },
      { kind: 'action', icon: 'mdi-phone', label: '電話', disabled: noPhone, onClick: onCall },
      {
        kind: 'sheet',
        icon: 'mdi-dots-horizontal',
        label: 'その他',
        title: '操作を選択',
        disabled: !view.value,
        entries: [
          { icon: 'mdi-history', label: '来店履歴を見る', onClick: onNotReady },
          { icon: 'mdi-map-marker', label: '地図で見る', onClick: onNotReady },
        ],
      },
    ]
  }

  function editFooter(): FooterItem[] {
    return [
      { kind: 'action', icon: 'mdi-close', label: 'キャンセル', onClick: onCancel },
      { kind: 'action', icon: 'mdi-undo', label: '元に戻す', disabled: !isDirty.value, onClick: onRevert },
      {
        kind: 'action',
        icon: 'mdi-content-save',
        label: '保存',
        emphasis: true,
        disabled: !isDirty.value,
        loading: saving.value,
        onClick: onSave,
      },
    ]
  }

  // 6. return
  return { form, view, fixedRows, input, statuses, isEditing, title, fieldRules, footerItems }
}
