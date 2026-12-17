import { ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * 通知（スナックバー）と確認ダイアログの共有状態。
 * - 完了・軽いエラー → success() / error() / info()（画面下のスナックバー）
 * - 確認・重いエラー → confirm() / alert()（ダイアログ。結果を await で受け取る）
 * 画面からは composables/useNotify・useConfirm 経由で使う。表示は App.vue に置いた AppNotifier が 1 か所で行うので、画面にダイアログやスナックバーを置かなくてよい。
 */
export type SnackbarType = 'success' | 'error' | 'info'

export interface DialogOptions {
  title: string
  message: string
  okText?: string
  cancelText?: string
  /** danger で OK ボタンを危険色にする（破棄・削除の確認など） */
  kind?: 'primary' | 'danger'
}

interface DialogState extends DialogOptions {
  /** false ならキャンセルボタンを出さない（alert） */
  cancellable: boolean
  resolve: (ok: boolean) => void
}

export const useNotifyStore = defineStore('notify', () => {
  // スナックバー
  const snackbarOpen = ref(false)
  const snackbarMessage = ref('')
  const snackbarType = ref<SnackbarType>('info')

  function show(message: string, type: SnackbarType) {
    snackbarMessage.value = message
    snackbarType.value = type
    snackbarOpen.value = true
  }

  const success = (message: string) => show(message, 'success')
  const error = (message: string) => show(message, 'error')
  const info = (message: string) => show(message, 'info')

  // ダイアログ（同時に 1 つ。開いている間に次が来たら、前のものはキャンセル扱いにする）
  const dialog = ref<DialogState | null>(null)

  function openDialog(options: DialogOptions, cancellable: boolean): Promise<boolean> {
    dialog.value?.resolve(false)
    return new Promise((resolve) => {
      dialog.value = { ...options, cancellable, resolve }
    })
  }

  /** 確認ダイアログ。OK で true、キャンセルで false */
  const confirm = (options: DialogOptions) => openDialog(options, true)

  /** 重いエラーなどの通知ダイアログ。OK を押すまで待つ */
  const alert = async (options: Omit<DialogOptions, 'cancelText'>) => {
    await openDialog(options, false)
  }

  function closeDialog(ok: boolean) {
    const current = dialog.value
    dialog.value = null
    current?.resolve(ok)
  }

  return { snackbarOpen, snackbarMessage, snackbarType, success, error, info, dialog, confirm, alert, closeDialog }
})
