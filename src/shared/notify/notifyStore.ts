/**
 * 通知（スナックバー）と確認ダイアログの共有状態。
 *
 * - 完了・軽いエラー → `success()` / `error()` / `info()`（画面下のスナックバー）
 * - 確認・重いエラー → `confirm()` / `alert()`（ダイアログ。結果を await で受け取る）
 *
 * 画面からは `shared/notify/useNotify`・`useConfirm` 経由で使う。表示は App.vue に置いた AppNotifier が 1 か所で行うので、
 * 画面にダイアログやスナックバーを置かなくてよい。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'
import { defineStore } from 'pinia'

/** スナックバーの種類。色とアイコンが変わる（success=緑 / error=赤 / info=既定色） */
export type SnackbarType = 'success' | 'error' | 'info'

/** 確認ダイアログ・通知ダイアログに渡す内容 */
export interface DialogOptions {
  /** ダイアログの見出し */
  title: string
  /** 本文（改行は表示に反映される） */
  message: string
  /**
   * OK ボタンの文言
   *
   * @defaultValue 'OK'
   */
  okText?: string
  /**
   * キャンセルボタンの文言（confirm のみ）
   *
   * @defaultValue 'キャンセル'
   */
  cancelText?: string
  /**
   * OK ボタンの色。danger で危険色にする（破棄・削除の確認など）
   *
   * @defaultValue 'primary'
   */
  kind?: 'primary' | 'danger'
}

/** 開いているダイアログの状態（ストア内部用） */
interface DialogState extends DialogOptions {
  /** false ならキャンセルボタンを出さない（alert） */
  cancellable: boolean
  /** 押されたボタンで Promise を解決する（OK=true / キャンセル=false） */
  resolve: (ok: boolean) => void
}

/**
 * 通知とダイアログのストア。
 *
 * ダイアログは同時に 1 つだけ。開いている間に次が来たら、前のものはキャンセル（false）扱いで閉じてから次を開く。
 *
 * @remarks
 * 画面から直接使わず、`useNotify()`（スナックバー）・`useConfirm()`（ダイアログ）を使う。
 * 表示側（AppNotifier）は `snackbarOpen` などの状態を見て描画し、ボタンが押されたら `closeDialog()` を呼ぶ。
 *
 * @returns ストア。メンバーは次のとおり。
 * - `snackbarOpen` / `snackbarMessage` / `snackbarType` … スナックバーの表示状態
 * - `success(message)` / `error(message)` / `info(message)` … スナックバーを出す
 * - `dialog` … 開いているダイアログ（なければ null）
 * - `confirm(options)` … 確認ダイアログを開き、OK なら true・キャンセルなら false で解決する Promise を返す
 * - `alert(options)` … 通知ダイアログ（OK のみ）を開き、OK が押されたら解決する Promise を返す
 * - `closeDialog(ok)` … ダイアログを閉じ、待っている側に結果を返す（AppNotifier が呼ぶ）
 */
export const useNotifyStore = defineStore('notify', () => {
  // スナックバー
  /** スナックバーを表示しているか */
  const snackbarOpen = ref(false)
  /** スナックバーの文言 */
  const snackbarMessage = ref('')
  /** スナックバーの種類 */
  const snackbarType = ref<SnackbarType>('info')

  /**
   * スナックバーを出す（表示中なら文言と種類を差し替える）。
   *
   * @param message - 表示する文言
   * @param type - 種類
   */
  function show(message: string, type: SnackbarType) {
    snackbarMessage.value = message
    snackbarType.value = type
    snackbarOpen.value = true
  }

  /** 完了を知らせる（緑） */
  const success = (message: string) => show(message, 'success')
  /** 軽いエラーを知らせる（赤） */
  const error = (message: string) => show(message, 'error')
  /** お知らせ（既定色） */
  const info = (message: string) => show(message, 'info')

  // ダイアログ（同時に 1 つ。開いている間に次が来たら、前のものはキャンセル扱いにする）
  /** 開いているダイアログ（なければ null） */
  const dialog = ref<DialogState | null>(null)

  /**
   * ダイアログを開く（共通処理）。
   *
   * @param options - 表示内容
   * @param cancellable - キャンセルボタンを出すか
   * @returns ボタンが押されたら解決する Promise（OK=true / キャンセル=false）
   */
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

  /**
   * ダイアログを閉じ、待っている側に結果を返す。
   *
   * @param ok - OK が押されたら true、キャンセル・外側タップなら false
   */
  function closeDialog(ok: boolean) {
    const current = dialog.value
    dialog.value = null
    current?.resolve(ok)
  }

  return { snackbarOpen, snackbarMessage, snackbarType, success, error, info, dialog, confirm, alert, closeDialog }
})
