import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApiStatus } from '@/shared/api/useApiStatus'
import type { FooterItem } from './PageFooter'

export interface PageLayoutProps {
  /** ヘッダーのタイトル。省略時は route.meta.title */
  title?: string
  /** 戻るボタンを出すか（App 画面・Home は false） */
  showBack?: boolean
  /** true でヘッダー下に進捗バー（callApi の通信中も自動で出る） */
  loading?: boolean
  /** フッター項目（方針書 4.6）。省略または空ならフッターを出さない */
  footerItems?: FooterItem[]
}

export function usePageLayout(props: PageLayoutProps) {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()
  const apiStatus = useApiStatus()

  // 3. 算出
  const pageTitle = computed(() => props.title ?? route.meta.title ?? '')
  const busy = computed(() => props.loading || apiStatus.busy)
  const hasFooter = computed(() => (props.footerItems?.length ?? 0) > 0)

  // 4. 関数
  function goBack() {
    if (window.history.state?.back) {
      router.back()
    } else if (route.meta.parent) {
      router.push({ name: route.meta.parent })
    } else {
      router.push({ name: 'home' })
    }
  }

  // 6. return
  return { pageTitle, busy, hasFooter, goBack }
}
