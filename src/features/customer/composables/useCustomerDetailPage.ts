/**
 * 顧客詳細画面の画面ロジック（PoC。方針書 11 章）。
 *
 * ページの値は {@link CustomerDetailModel} 1 つにまとめ、編集中の値（input）を子の CustomerEditForm に v-model で渡す。
 * URL の ID で見本データから顧客を探して表示する。「編集」で変更できる項目が入力欄になり、
 * 「保存」で画面の値を書き換えて通知を出す（保存先はまだない）。「キャンセル」で表示に戻る。
 * 他のプロジェクトへ持っていけるように vue だけを使い、通知もページに置いた BaseSnackbar に出す（このプロジェクトの useNotify は呼ばない）。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { customers, statuses } from '../sampleData'
import type { CustomerDetailModel } from '../types'

/**
 * 顧客詳細画面のロジック。
 *
 * @param props - 画面の props（`id`=顧客ID。ルートの `:id`）
 * @returns 表示に使う値と操作。
 * - `model` … ページのモデル（`customer`=表示中の顧客、`input`=編集中の値。表示モードでは null）
 * - `isEditing` … 編集モードか
 * - `title` … ヘッダーのタイトル（編集中は「顧客詳細（編集中）」）
 * - `statuses` … 状態の選択肢
 * - `message` … 画面下の通知に出す文言
 * - `messageOpen` … 画面下の通知を出しているか（BaseSnackbar の v-model）
 * - `onEdit()` / `onCancel()` / `onSave()` … フッターの「編集」「キャンセル」「保存」
 * - `onCall()` … フッターの「電話」。tel: で発信画面を開く
 * - `onNotReady()` … 「その他」の来店履歴・地図（準備中の通知）
 */
export function useCustomerDetailPage(props: { id: string }) {
  // 2. 状態
  /** ページのモデル（URL の ID で見本データから顧客を探す。最初は表示モード） */
  const model = ref<CustomerDetailModel>({ customer: customers.find((c) => c.id === props.id), input: null })
  /** 画面下の通知に出す文言 */
  const message = ref('')
  /** 画面下の通知を出しているか */
  const messageOpen = ref(false)

  // 3. 算出
  /** 編集モードか */
  const isEditing = computed(() => model.value.input !== null)
  /** ヘッダーのタイトル（編集中は「顧客詳細（編集中）」） */
  const title = computed(() => (isEditing.value ? '顧客詳細（編集中）' : '顧客詳細'))

  // 4. 関数
  /** 画面下に通知を出す */
  function showMessage(text: string) {
    message.value = text
    messageOpen.value = true
  }

  /** 編集: 表示中の値を入力欄にコピーして編集モードにする */
  function onEdit() {
    const { customer } = model.value
    if (customer) model.value.input = { ...customer }
  }

  /** キャンセル: 入力を捨てて表示モードに戻る */
  function onCancel() {
    model.value.input = null
  }

  /** 保存: 入力を表示中の顧客に書き戻し、通知して表示モードに戻る（保存先はまだない） */
  function onSave() {
    const { customer, input } = model.value
    if (customer && input) Object.assign(customer, input)
    showMessage('保存しました')
    model.value.input = null
  }

  /** 電話: tel: で発信画面を開く */
  function onCall() {
    const phone = model.value.customer?.phone
    if (phone && phone !== '-') window.location.href = `tel:${phone}`
  }

  /** 準備中の操作（来店履歴・地図） */
  function onNotReady() {
    showMessage('準備中です')
  }

  // 6. return
  return { model, isEditing, title, statuses, message, messageOpen, onEdit, onCancel, onSave, onCall, onNotReady }
}
