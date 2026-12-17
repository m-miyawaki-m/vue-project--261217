/**
 * PageLayout（全画面共通のレイアウト。方針書 4 章）の型と画面ロジック。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApiStatus } from '@/shared/api/useApiStatus'
import type { FooterItem } from './PageFooter'

/** PageLayout の props */
export interface PageLayoutProps {
  /** ヘッダーのタイトル。省略時は route.meta.title */
  title?: string
  /**
   * 戻るボタンを出すか（App 画面・Home は false）
   *
   * @defaultValue true
   */
  showBack?: boolean
  /**
   * true でヘッダー下に進捗バー（callApi の通信中も自動で出る）
   *
   * @defaultValue false
   */
  loading?: boolean
  /** フッター項目（方針書 4.6）。省略または空ならフッターを出さない */
  footerItems?: FooterItem[]
}

/**
 * PageLayout のロジック。タイトル・進捗バー・フッターの有無と、ヘッダーの「戻る」の動きを決める。
 *
 * @param props - PageLayout の props
 * @returns 表示に使う値と操作。
 * - `pageTitle` … ヘッダーのタイトル（props.title → route.meta.title → 空文字 の順）
 * - `busy` … 進捗バーを出すか（props.loading または通信中）
 * - `hasFooter` … フッター項目が 1 つ以上あるか
 * - `goBack()` … 戻る。履歴があれば 1 つ戻り、なければ `meta.parent` の画面へ、それもなければホームへ
 *   （URL を直接開いた・再読み込みしたときでもアプリの外へ出ないようにするため）
 */
export function usePageLayout(props: PageLayoutProps) {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()
  const apiStatus = useApiStatus()

  // 3. 算出
  /** ヘッダーのタイトル（props.title → route.meta.title → 空文字 の順） */
  const pageTitle = computed(() => props.title ?? route.meta.title ?? '')
  /** 進捗バーを出すか（props.loading または callApi の通信中） */
  const busy = computed(() => props.loading || apiStatus.busy)
  /** フッター項目が 1 つ以上あるか（なければフッターを出さない） */
  const hasFooter = computed(() => (props.footerItems?.length ?? 0) > 0)

  // 4. 関数
  /** 戻る: 履歴があれば 1 つ戻り、なければ meta.parent の画面へ、それもなければホームへ */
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
