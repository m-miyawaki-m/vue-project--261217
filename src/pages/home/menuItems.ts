import type { RouteLocationRaw } from 'vue-router'

export interface MenuItem {
  icon: string
  title: string
  subtitle?: string
  /** 遷移先。未実装の業務（仮）は省略し、押すと「準備中」を知らせる */
  to?: RouteLocationRaw
}

/** メニュー定義。業務を追加するときはここに 1 行足す */
export const menuItems: MenuItem[] = [
  { icon: 'mdi-account-group', title: '顧客', subtitle: '検索・一覧・詳細', to: { name: 'customer-search' } },
  // 以下は仮の業務（画面ができたら to を足す）
  { icon: 'mdi-cart-outline', title: '受注', subtitle: '準備中' },
  { icon: 'mdi-package-variant-closed', title: '在庫', subtitle: '準備中' },
  { icon: 'mdi-chart-bar', title: '実績', subtitle: '準備中' },
]
