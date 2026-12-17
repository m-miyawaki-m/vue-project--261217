import type { FooterItem } from '@/layouts/PageFooter'

// TODO(読み取りスレッド): 方針書 12 章に沿って実装する。今は空の画面
export function useScanPage() {
  const footerItems: FooterItem[] = []
  return { footerItems }
}
