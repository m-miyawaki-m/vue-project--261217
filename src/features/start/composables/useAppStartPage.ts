/**
 * App（起動）画面の画面ロジック（方針書 3 章）。
 *
 * @packageDocumentation
 */
import { useRouter } from 'vue-router'

/**
 * App（起動）画面のロジック。アプリ名と開始ボタンだけを出し、開始でホーム（メニュー）へ進む。
 *
 * @returns 表示に使う値と操作。
 * - `appName` … アプリ名
 * - `subtitle` … アプリ名の下の説明
 * - `onStart()` … 開始ボタン。ホームへ `replace` で遷移する（ホームで端末の戻るを押しても起動画面に戻らないように）
 */
export function useAppStartPage() {
  // 1. 依存
  const router = useRouter()

  // 4. 関数
  /** 開始ボタン: ホームへ進む。Home で端末の戻るを押しても App 画面に戻らないよう replace（方針書 3 章） */
  function onStart() {
    router.replace({ name: 'home' })
  }

  // 6. return
  return { appName: '業務アプリ', subtitle: '業務を選んで始めます', onStart }
}
