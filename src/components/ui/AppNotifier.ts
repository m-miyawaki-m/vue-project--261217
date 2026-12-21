/**
 * AppNotifier（全画面共通のスナックバー・ダイアログ表示）の画面ロジック。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useNotifyStore } from '@/shared/notify/notifyStore'

/**
 * AppNotifier のロジック。通知ストアの状態を、表示用の ref とボタン操作に橋渡しする。
 *
 * App.vue に 1 つだけ置かれ、`useNotify()`・`useConfirm()`・`callApi()` からの通知をすべてここで表示する。
 *
 * @returns 表示に使う値と操作。
 * - `snackbarOpen` / `snackbarMessage` / `snackbarType` … スナックバーの表示状態（ストアの ref。v-model で閉じられる）
 * - `dialog` … 開いているダイアログの内容（なければ null）
 * - `dialogOpen` … ダイアログを開いているか
 * - `onOk()` … OK ボタン。ダイアログを閉じて true を返す
 * - `onCancel()` … キャンセルボタン・外側タップ。ダイアログを閉じて false を返す
 */
export function useAppNotifier() {
  const notify = useNotifyStore()
  const { snackbarOpen, snackbarMessage, snackbarType, dialog } = storeToRefs(notify)

  /** ダイアログを開いているか（dialog があれば true） */
  const dialogOpen = computed(() => dialog.value !== null)

  /** OK ボタン: ダイアログを閉じ、待っている側に true を返す */
  const onOk = () => notify.closeDialog(true)
  /** キャンセルボタン: ダイアログを閉じ、待っている側に false を返す */
  const onCancel = () => notify.closeDialog(false)

  return { snackbarOpen, snackbarMessage, snackbarType, dialog, dialogOpen, onOk, onCancel }
}
