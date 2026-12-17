import type { FooterItem } from '@/layouts/PageFooter'
import { homeItem } from '@/layouts/footerPresets'

// TODO(顧客スレッド): 方針書に沿って実装する。今は空の画面
export function useCustomerDetailPage() {
  const footerItems: FooterItem[] = [homeItem]
  return { footerItems }
}
