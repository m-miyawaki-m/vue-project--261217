/**
 * Vuetify の設定（方針書 1 章・8 章）。
 *
 * @packageDocumentation
 */
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import { ja } from 'vuetify/locale'

/**
 * Vuetify の設定（テーマ・アイコン・言語）。
 *
 * - テーマ: light
 * - アイコン: Material Design Icons（`mdi-xxx` で指定）
 * - 言語: 日本語（部品内の既定文言・日付表示）
 *
 * 部品ごとの見た目は Base〜 ラッパーの中で決めるので、ここでは全体に効く設定だけを置く。
 */
export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'light',
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  locale: {
    locale: 'ja',
    fallback: 'ja',
    messages: { ja },
  },
  date: {
    locale: { ja: 'ja-JP' },
  },
})
