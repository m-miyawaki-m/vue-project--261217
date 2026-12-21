/**
 * MainHeader（全画面共通のヘッダー。方針書 4 章）の画面ロジック。型は ../types.ts。
 *
 * 他のプロジェクトへそのまま持っていけるように、vue と vue-router だけを使う（このプロジェクトのストアや関数は呼ばない）。
 * 受け側のプロジェクトに必要なのは、ルート名 `home` のホーム画面だけ（戻る先がないときに使う）。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { MainHeaderProps } from '../types'

/** 戻る先が分からないときに開く画面のルート名 */
const HOME_ROUTE = 'home'

/**
 * MainHeader のロジック。タイトルの表示、「戻る」の動き、ヘルプダイアログの開閉を決める。
 *
 * @param props - MainHeader の props（タイトル・戻るボタンの有無・ローディング）
 * @returns 表示に使う値と操作。
 * - `pageTitle` … ヘッダーのタイトル（props.title → route.meta.title → 空文字 の順）
 * - `helpOpen` … ヘルプダイアログを開いているか（MainHeader の中のダイアログの v-model）
 * - `goBack()` … 戻る。履歴があれば 1 つ戻り、なければ `meta.parent` の画面へ、それもなければホームへ
 *   （URL を直接開いた・再読み込みしたときでもアプリの外へ出ないようにするため）
 * - `onHelp()` … ヘルプボタン。ヘルプダイアログを開く（内容は未定のため、今はページ名と「準備中」だけ）
 * - `onHelpClose()` … ヘルプダイアログの OK。ダイアログを閉じる
 */
export function useMainHeader(props: MainHeaderProps) {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()

  // 2. 状態
  /** ヘルプダイアログを開いているか */
  const helpOpen = ref(false)

  // 3. 算出
  /** ヘッダーのタイトル（props.title → route.meta.title → 空文字 の順。meta の型を決めていないプロジェクトでも動くよう文字列か確かめる） */
  const pageTitle = computed(() => {
    const metaTitle = route.meta.title
    return props.title ?? (typeof metaTitle === 'string' ? metaTitle : '')
  })

  // 4. 関数
  /** 戻る: 履歴があれば 1 つ戻り、なければ meta.parent の画面へ、それもなければホームへ */
  function goBack() {
    const parent = route.meta.parent
    if (window.history.state?.back) {
      router.back()
    } else {
      router.push({ name: typeof parent === 'string' ? parent : HOME_ROUTE })
    }
  }

  /** ヘルプ: ヘルプダイアログを開く（PDF 表示などの中身は未定） */
  function onHelp() {
    helpOpen.value = true
  }

  /** ヘルプを閉じる: ダイアログの OK で閉じる */
  function onHelpClose() {
    helpOpen.value = false
  }

  // 6. return
  return { pageTitle, helpOpen, goBack, onHelp, onHelpClose }
}
