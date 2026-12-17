/**
 * 確認ダイアログを開く composable。
 *
 * @packageDocumentation
 */
import { useNotifyStore, type DialogOptions } from '@/shared/notify/notifyStore'

/**
 * 確認ダイアログを開き、OK なら true を返す関数を返す。
 *
 * 保存・破棄・削除など、利用者に確かめてから進めたい操作の前に使う。
 * ダイアログの表示は App.vue の AppNotifier が行うので、画面側にダイアログ部品を置く必要はない。
 *
 * @remarks
 * - 見出しは既定で「確認」。`options.title` で変えられる。
 * - 破棄・削除の確認は `{ kind: 'danger', okText: '破棄' }` のように OK ボタンを危険色にする。
 * - 別の確認ダイアログが開いている間に呼ぶと、前のダイアログはキャンセル（false）扱いで閉じる。
 *
 * @returns 確認ダイアログを開く関数 `(message, options?) => Promise<boolean>`。
 *   `message` は本文、`options` は見出し・ボタン文言・色（{@link DialogOptions} の一部）。OK で true、キャンセルで false に解決する。
 *
 * @example
 * ```ts
 * const confirm = useConfirm()
 * if (!(await confirm('変更を破棄しますか？', { kind: 'danger', okText: '破棄' }))) return
 * ```
 */
export function useConfirm() {
  const store = useNotifyStore()
  return (message: string, options: Partial<DialogOptions> = {}): Promise<boolean> =>
    store.confirm({ title: '確認', ...options, message })
}
