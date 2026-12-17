import { useNotifyStore } from '@/shared/notify/notifyStore'

/**
 * 画面下のスナックバーで知らせる（完了・軽いエラー）。
 * @example
 * const notify = useNotify()
 * notify.success('保存しました')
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
