import { useRouter } from 'vue-router'

export function useAppStartPage() {
  // 1. 依存
  const router = useRouter()

  // 4. 関数
  // Home で端末の戻るを押しても App 画面に戻らないよう replace（方針書 3 章）
  function onStart() {
    router.replace({ name: 'home' })
  }

  // 6. return
  return { appName: '業務アプリ', subtitle: '業務を選んで始めます', onStart }
}
