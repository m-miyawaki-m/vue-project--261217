import type { RouteLocationRaw } from 'vue-router'

export interface MenuItem {
  icon: string
  title: string
  subtitle?: string
  to: RouteLocationRaw
}

/** メニュー定義。業務を追加するときはここに 1 行足す */
export const menuItems: MenuItem[] = [
  { icon: 'mdi-account-group', title: '顧客', subtitle: '検索・一覧・詳細', to: { name: 'customer-search' } },
]
