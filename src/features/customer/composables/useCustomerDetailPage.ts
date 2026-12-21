/**
 * 顧客詳細画面の画面ロジック（表示モード／編集モード。方針書 11 章）。
 *
 * @packageDocumentation
 */
import { computed, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import type { FooterItem } from '@/layouts/MainLayout/types'
import { homeItem } from '@/layouts/MainLayout/footerPresets'
import { useConfirm } from '@/shared/notify/useConfirm'
import { useLeaveGuard } from '@/shared/navigation/useLeaveGuard'
import { useNotify } from '@/shared/notify/useNotify'
import { rules, type Rule } from '@/shared/rules'
import { getCustomerDetail, saveCustomerDetail } from '../api'
import { useCustomerStore } from '../store'
import { createCustomerDetailInput, type CustomerDetailInput, type CustomerDetailView } from '../types'

/** 表示する 1 行（項目名: 値） */
export interface DetailRow {
  /** 項目名 */
  readonly label: string
  /** 値（整形済み。未設定は '-'） */
  readonly value: string
}

/** メモの最大文字数 */
const MEMO_MAX = 200
/** 未設定の値の表示（電話番号がないときの判定に使う） */
const NONE = '-'
/** 変更を破棄するときの確認文 */
const DISCARD_MESSAGE = '変更を破棄しますか？'

/**
 * 変更しない項目（表示モード・編集モードともにそのまま表示）の行を作る。
 *
 * @param view - 顧客詳細
 * @returns 表示する行（顧客ID・地域・住所・電話番号・最終来店日・担当者）
 */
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

/**
 * 顧客詳細画面のロジック。1 画面で表示モードと編集モードを切り替える（画面遷移しない）。
 *
 * - 表示モード: フッターはホーム／一覧／編集／電話／その他（来店履歴・地図は準備中）。
 * - 編集モード: 変更できる項目（取引状況・次回訪問日・メモ・お知らせ）だけ入力欄になり、
 *   フッターはキャンセル／元に戻す／保存。保存成功・キャンセルで表示モードに戻る。
 * - 変更があるままのキャンセル・画面離脱は確認する（{@link useLeaveGuard}）。
 * - 編集中の値は画面だけで持ち、ストアには保存成功後の詳細だけを入れる（方針書 6.2）。
 *
 * @param props - 画面の props（`id`=顧客ID。ルートの `:id`）
 * @returns 表示に使う値と操作。
 * - `form` … フォームの参照（入力チェックに使う）
 * - `view` … 表示中の顧客詳細（読み込み中・別の顧客のデータなら null）
 * - `fixedRows` … 変更しない項目の行
 * - `input` … 編集中の入力項目（表示モードでは null）
 * - `statuses` … 取引状況の選択肢
 * - `isEditing` … 編集モードか
 * - `title` … ヘッダーのタイトル（編集中は「顧客詳細（編集中）」）
 * - `fieldRules` … 項目ごとの入力チェック
 * - `footerItems` … フッター項目（モードで切り替わる）
 */
export function useCustomerDetailPage(props: { id: string }) {
  // 1. 依存
  const store = useCustomerStore()
  const { options } = storeToRefs(store)
  const confirm = useConfirm()
  const notify = useNotify()

  // 2. 状態（編集中の値は画面だけで持つ。方針書 6.2）
  /** 表示モード／編集モード */
  const mode = ref<'view' | 'edit'>('view')
  /** フォームの参照（編集モードの入力チェックに使う） */
  const form = ref<VForm>()
  /** 編集中の入力項目（表示モードでは null） */
  const input = ref<CustomerDetailInput | null>(null)
  /** 編集開始時の値（元に戻す・変更の検知に使う） */
  const original = ref<CustomerDetailInput | null>(null)
  /** 保存中か（二重押しを防ぎ、保存ボタンを処理中表示にする） */
  const saving = ref(false)

  // 3. 算出
  /** ストアの詳細が別の顧客のもの（前に開いた顧客）なら出さない */
  const view = computed(() => (store.detail?.id === props.id ? store.detail : null))
  /** 変更しない項目の行（読み込み前は空） */
  const fixedRows = computed(() => (view.value ? toFixedRows(view.value) : []))
  /** 取引状況の選択肢（未取得なら空） */
  const statuses = computed(() => options.value?.statuses ?? [])
  /** 編集モードか */
  const isEditing = computed(() => mode.value === 'edit')
  /** 変更があるか（編集モードで、入力が編集開始時の値と違う）。キャンセル・離脱の確認と、保存・元に戻すの活性に使う */
  const isDirty = computed(
    () => isEditing.value && JSON.stringify(input.value) !== JSON.stringify(original.value),
  )
  /** ヘッダーのタイトル（編集中は「顧客詳細（編集中）」） */
  const title = computed(() => (isEditing.value ? '顧客詳細（編集中）' : '顧客詳細'))
  const fieldRules: Readonly<Record<'nextVisitDate' | 'memo', Rule[]>> = {
    nextVisitDate: [rules.date()],
    memo: [rules.maxLength(MEMO_MAX)],
  }

  // 4. 関数
  /** 表示モードに戻す（編集中の値を捨てる） */
  function backToView() {
    mode.value = 'view'
    input.value = null
    original.value = null
  }

  /** 編集。表示中の値を入力欄の初期値にして編集モードにする */
  function onEdit() {
    if (!view.value) return
    original.value = createCustomerDetailInput(view.value)
    input.value = createCustomerDetailInput(view.value)
    mode.value = 'edit'
  }

  /** 元に戻す。入力欄を編集開始時の値に戻す（編集モードのまま） */
  function onRevert() {
    if (!original.value) return
    input.value = structuredClone(original.value)
    form.value?.resetValidation()
  }

  /** キャンセル。変更があれば確認してから表示モードに戻る */
  async function onCancel() {
    if (isDirty.value && !(await confirm(DISCARD_MESSAGE, { kind: 'danger', okText: '破棄' }))) return
    backToView()
  }

  /** 保存。入力チェック → 保存 → 更新後の詳細をストアへ → 表示モードへ */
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

  /** 電話。電話番号があれば tel: で発信画面を開く */
  function onCall() {
    const phone = view.value?.phone
    if (!phone || phone === NONE) return
    window.location.href = `tel:${phone}`
  }

  /** 準備中の操作（来店履歴・地図） */
  function onNotReady() {
    notify.info('準備中です')
  }

  /**
   * 顧客詳細を読み込んでストアに入れる（表示モードに戻してから）。
   *
   * @param id - 顧客ID
   */
  async function load(id: string) {
    backToView()
    const result = await getCustomerDetail(id)
    if (result.ok) store.setDetail(result.data)
  }

  // 5. ライフサイクル
  /** 変更があるまま画面を離れようとしたら「破棄しますか？」を確認する */
  useLeaveGuard(isDirty)
  /** 画面表示時: 顧客詳細を読み込む */
  onMounted(() => load(props.id))
  /** 顧客ID が変わったとき: 同じ画面のまま別の顧客に切り替わった（ルートの再利用）ので読み直す */
  watch(
    () => props.id,
    (id) => load(id),
  )

  /** フッター項目（表示モードと編集モードで切り替える） */
  const footerItems = computed<FooterItem[]>(() =>
    isEditing.value ? editFooter() : viewFooter(),
  )

  /** 表示モードのフッター項目 */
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

  /** 編集モードのフッター項目 */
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
