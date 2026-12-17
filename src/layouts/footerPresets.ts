/**
 * よく使うフッター項目の定義済みセット（方針書 4.6）。
 *
 * @packageDocumentation
 */
import type { FooterItem } from './PageFooter'

/** ホーム（メニュー）へ戻るフッター項目。よく使うフッター項目は、画面ごとに書き直さずにここから使う */
export const homeItem: FooterItem = { kind: 'nav', icon: 'mdi-home', label: 'ホーム', to: { name: 'home' } }
