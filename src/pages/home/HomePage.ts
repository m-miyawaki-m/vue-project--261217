import { useRouter } from 'vue-router'
import { useNotify } from '@/composables/useNotify'
import { menuItems, type MenuItem } from './menuItems'

export function useHomePage() {
  // 1. 依存
  const router = useRouter()
  const notify = useNotify()

  // 4. 関数
  /** 業務を選ぶ。遷移先がない仮の業務は「準備中」を知らせるだけ */
  function onSelect(item: MenuItem) {
    if (item.to) {
      router.push(item.to)
    } else {
      notify.info(`${item.title}は準備中です`)
    }
  }

  // 6. return
  return { menuItems, onSelect }
}
