import type { FooterItem } from './PageFooter'

/** よく使うフッター項目。画面ごとに書き直さずにここから使う（方針書 4.6） */
export const homeItem: FooterItem = { kind: 'nav', icon: 'mdi-home', label: 'ホーム', to: { name: 'home' } }
