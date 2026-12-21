/**
 * UI 部品（components/ui）の小さな型。
 *
 * 部品と一緒に他のプロジェクトへ持っていけるように、部品の型は components/ui の中に置く。
 *
 * @packageDocumentation
 */

/**
 * プルダウン・ラジオ・トグルの選択肢 1 件。
 *
 * Vuetify の `items`（`item-title="title"` / `item-value="value"`）にそのまま渡せる形。
 * マスタ（コード・名称）から作るときは `{ title: name, value: code }` の形にして渡す。
 *
 * @typeParam T - 値の型（既定は文字列）
 */
export interface SelectOption<T = string> {
  /** 画面に出す文言 */
  title: string
  /** 選んだときに v-model に入る値 */
  value: T
}
