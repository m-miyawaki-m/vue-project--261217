/**
 * MainHeader（全画面共通のヘッダー。方針書 4 章）の画面ロジック。型は ../types.ts。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useApiStatus } from '@/shared/api/useApiStatus'
import { useNotify } from '@/shared/notify/useNotify'
import type { MainHeaderProps } from '../types'

/**
 * MainHeader のロジック。タイトル・進捗バーの表示と、「戻る」の動きを決める。
 *
 * @param props - MainHeader の props（MainLayout から受け取ったタイトル・戻るボタンの有無・ローディング）
 * @returns 表示に使う値と操作。
 * - `pageTitle` … ヘッダーのタイトル（props.title → route.meta.title → 空文字 の順）
 * - `busy` … 進捗バーを出すか（props.loading または通信中）
 * - `goBack()` … 戻る。履歴があれば 1 つ戻り、なければ `meta.parent` の画面へ、それもなければホームへ
 *   （URL を直接開いた・再読み込みしたときでもアプリの外へ出ないようにするため）
 * - `onHelp()` … ヘルプボタン。この画面のヘルプをダイアログで出す（内容は未定のため、今はページ名と「準備中」だけ）
 */
export function useMainHeader(props: MainHeaderProps) {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()
  const apiStatus = useApiStatus()
  const notify = useNotify()

  // 3. 算出
  /** ヘッダーのタイトル（props.title → route.meta.title → 空文字 の順） */
  const pageTitle = computed(() => props.title ?? route.meta.title ?? '')
  /** 進捗バーを出すか（props.loading または callApi の通信中） */
  const busy = computed(() => props.loading || apiStatus.busy)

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

  /** ヘルプ: この画面のヘルプをダイアログで出す（PDF 表示などの中身は未定。今は仮の文言だけ） */
  function onHelp() {
    void notify.alert(`「${pageTitle.value}」のヘルプは準備中です。`, 'ヘルプ')
  }

  // 6. return
  return { pageTitle, busy, goBack, onHelp }
}
