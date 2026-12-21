/**
 * スナックバー・通知ダイアログで利用者に知らせる composable。
 *
 * @packageDocumentation
 */
import { useNotifyStore } from '@/shared/notify/notifyStore'

/**
 * 画面下のスナックバー（完了・軽いエラー）と、通知ダイアログ（重いエラー）で知らせる関数をまとめて返す。
 *
 * 表示は App.vue の AppNotifier が 1 か所で行うので、画面にスナックバー部品を置く必要はない。
 *
 * @remarks
 * 通信エラーは `callApi()` が自動で知らせるので、業務 API・画面でもう一度 `error()` を呼ばない。
 *
 * @returns 次の関数を持つオブジェクト。
 * - `success(message)` … 完了を知らせる（緑のスナックバー）
 * - `error(message)` … 軽いエラーを知らせる（赤のスナックバー）
 * - `info(message)` … お知らせ（既定色のスナックバー。「準備中です」など）
 * - `alert(message, title?)` … 重いエラーなど、OK を押すまで待つダイアログ。見出しの既定は「エラー」。OK で解決する Promise を返す
 *
 * @example
 * ```ts
 * const notify = useNotify()
 * notify.success('保存しました')
 * ```
 */
export function useNotify() {
  const store = useNotifyStore()
  return {
    success: (message: string) => store.success(message),
    error: (message: string) => store.error(message),
    info: (message: string) => store.info(message),
    /** 重いエラーなど、OK を押すまで待つダイアログ */
    alert: (message: string, title = 'エラー') => store.alert({ title, message }),
  }
}
