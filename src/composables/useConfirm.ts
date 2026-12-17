import { useNotifyStore, type DialogOptions } from '@/shared/notify/notifyStore'

/**
 * 確認ダイアログを開き、OK なら true を返す関数を返す。
 * @example
 * const confirm = useConfirm()
 * if (!(await confirm('変更を破棄しますか？', { kind: 'danger', okText: '破棄' }))) return
 */
export function useConfirm() {
  const store = useNotifyStore()
  return (message: string, options: Partial<DialogOptions> = {}): Promise<boolean> =>
    store.confirm({ title: '確認', ...options, message })
}
