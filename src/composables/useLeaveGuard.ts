import type { Ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useConfirm } from './useConfirm'

/**
 * 変更があるまま画面を離れようとしたら確認する（方針書 11.2）。
 * ヘッダーの戻る・端末の戻る・フッターの遷移のどれでも効く。
 */
export function useLeaveGuard(isDirty: Ref<boolean>, message = '変更を破棄しますか？') {
  const confirm = useConfirm()
  onBeforeRouteLeave(async () => {
    if (!isDirty.value) return true
    return confirm(message, { kind: 'danger', okText: '破棄' })
  })
}
