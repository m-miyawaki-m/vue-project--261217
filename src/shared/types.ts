/**
 * 業務をまたいで使う小さな型。
 *
 * @packageDocumentation
 */

/**
 * プルダウン・ラジオ・トグルの選択肢 1 件。
 *
 * Vuetify の `items`（`item-title="title"` / `item-value="value"`）にそのまま渡せる形。
 * マスタ（コード・名称）から作るときは業務 API で `{ title: name, value: code }` に変換する。
 *
 * @typeParam T - 値の型（既定は文字列）
 */
export interface SelectOption<T = string> {
  /** 画面に出す文言 */
  title: string
  /** 選んだときに v-model に入る値 */
  value: T
}
