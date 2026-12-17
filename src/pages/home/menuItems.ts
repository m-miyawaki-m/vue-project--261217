/**
 * ホーム（メニュー）画面に並べる業務の定義。
 *
 * @packageDocumentation
 */
import type { RouteLocationRaw } from 'vue-router'

/** メニューの 1 行（業務 1 つ） */
export interface MenuItem {
  /** 行頭のアイコン（mdi-xxx） */
  icon: string
  /** 業務名 */
  title: string
  /** 業務名の下に出す補足 */
  subtitle?: string
  /** 遷移先。未実装の業務（仮）は省略し、押すと「準備中」を知らせる */
  to?: RouteLocationRaw
}

/**
 * メニュー定義（上から順に表示）。業務を追加するときはここに 1 行足す。
 *
 * 画面ができていない仮の業務は `to` を付けない（押すと「準備中」を知らせる）。
 */
export const menuItems: MenuItem[] = [
  { icon: 'mdi-account-group', title: '顧客', subtitle: '検索・一覧・詳細', to: { name: 'customer-search' } },
  // 以下は仮の業務（画面ができたら to を足す）
  { icon: 'mdi-cart-outline', title: '受注', subtitle: '準備中' },
  { icon: 'mdi-package-variant-closed', title: '在庫', subtitle: '準備中' },
  { icon: 'mdi-chart-bar', title: '実績', subtitle: '準備中' },
]
