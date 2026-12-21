/**
 * BaseButton（ボタン。方針書 8.2）の型と画面ロジック。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/** BaseButton の props */
export interface BaseButtonProps {
  /**
   * ボタンの種類。primary=主ボタン / secondary=副ボタン（枠線） / danger=削除など危険な操作
   *
   * @defaultValue 'primary'
   */
  kind?: 'primary' | 'secondary' | 'danger'
  /**
   * 横幅いっぱいに広げるか（App 画面の「開始」など）
   *
   * @defaultValue false
   */
  block?: boolean
  /** 押したときの遷移先（`{ name: 'customer-search' }` のようにルート名で書く）。遷移だけのボタン（メニューなど）に使う */
  to?: RouteLocationRaw
}

/**
 * BaseButton のロジック。`kind` を Vuetify の色（color）と見た目（variant）に変換する。
 *
 * | kind | color | variant |
 * | --- | --- | --- |
 * | primary | primary | flat（塗りつぶし） |
 * | secondary | primary | outlined（枠線） |
 * | danger | error | flat（塗りつぶし） |
 *
 * @param props - BaseButton の props
 * @returns `color`（v-btn の color）と `variant`（v-btn の variant）の算出値
 */
export function useBaseButton(props: BaseButtonProps) {
  /** v-btn の color（danger なら error、それ以外は primary） */
  const color = computed(() => (props.kind === 'danger' ? 'error' : 'primary'))
  /** v-btn の variant（secondary なら outlined、それ以外は flat） */
  const variant = computed(() => (props.kind === 'secondary' ? 'outlined' : 'flat'))
  return { color, variant }
}
