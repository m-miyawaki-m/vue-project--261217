import { useRouter } from 'vue-router'

export function useAppStartPage() {
  const router = useRouter()

  // Home で端末の戻るを押しても App 画面に戻らないよう replace（方針書 3 章）
  function onStart() {
    router.replace({ name: 'home' })
  }

  return { appName: '業務アプリ', onStart }
}
