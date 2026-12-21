/**
 * 未保存の変更があるときの画面離脱確認（方針書 11.2）。
 *
 * @packageDocumentation
 */
import type { Ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useConfirm } from '@/shared/notify/useConfirm'

/**
 * 変更があるまま画面を離れようとしたら確認する。
 *
 * ルートを離れる直前（`onBeforeRouteLeave`）に `isDirty` を見て、true なら「破棄しますか？」の確認ダイアログを出す。
 * OK なら離脱、キャンセルなら画面に留まる。ヘッダーの戻る・端末の戻るボタン・フッターの遷移のどれでも効く。
 *
 * @remarks
 * - 画面の `useXxx()` の中（setup 中）で呼ぶこと。ルートに対応するコンポーネント以外で呼んでも効かない。
 * - 保存成功後に離脱するときは、先に `isDirty` が false になるよう状態を戻しておく（でないと確認が出る）。
 *
 * @param isDirty - 変更があるか（編集モード中で、元の値と違うとき true にする算出値など）
 * @param message - 確認ダイアログの本文
 *
 * @example
 * ```ts
 * const isDirty = computed(
 *   () => isEditing.value && JSON.stringify(input.value) !== JSON.stringify(original.value),
 * )
 * useLeaveGuard(isDirty)
 * ```
 */
export function useLeaveGuard(isDirty: Ref<boolean>, message = '変更を破棄しますか？') {
  const confirm = useConfirm()
  /** 画面を離れる直前: 変更がなければそのまま離れ、あれば確認して OK のときだけ離れる */
  onBeforeRouteLeave(async () => {
    if (!isDirty.value) return true
    return confirm(message, { kind: 'danger', okText: '破棄' })
  })
}
