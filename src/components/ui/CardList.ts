/**
 * CardList（カード型の一覧。方針書 10 章）の型と画面ロジック。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'

/**
 * 一覧カードに出す項目の定義（方針書 10.1）。
 *
 * 画面ごとに `listFields.ts` などで配列として定義し、CardList の `fields` に渡す。
 * `role` を付けた項目はカードの見出し（title / subtitle）に、付けない項目は本文に「項目名　値」の行で並ぶ。
 *
 * @typeParam T - 一覧 1 件の型（通常は画面表示用データ `XxxView`）
 *
 * @example
 * ```ts
 * export const customerListFields: CardField<CustomerListItemView>[] = [
 *   { key: 'name', label: '氏名', role: 'title' },
 *   { key: 'kana', label: 'カナ', role: 'subtitle' },
 *   { key: 'area', label: '地域' },
 * ]
 * ```
 */
export interface CardField<T> {
  /** 表示する項目（T のプロパティ名） */
  key: keyof T & string
  /** 項目名（本文の行の左側に出る。見出しの項目では使わない） */
  label: string
  /**
   * 表示形式。値を表示用の文字列にする関数。
   * 通常は View への変換時（業務 API）に整形済みなので不要。省略時は空なら `-`、それ以外は `String(value)`。
   */
  format?: (value: T[keyof T], item: T) => string
  /** カードの見出しに使う項目（title=見出し / subtitle=小見出し）。省略時は本文に「項目名  値」で表示 */
  role?: 'title' | 'subtitle'
}

/**
 * CardList の props。
 *
 * @typeParam T - 一覧 1 件の型
 */
export interface CardListProps<T> {
  /** 表示するデータ。0 件なら「該当するデータがありません」を出す */
  items: T[]
  /** 表示項目の定義（並べた順に表示する） */
  fields: CardField<T>[]
  /** 1 件を識別する項目名（例 'id'）。v-for の key に使う */
  itemKey: keyof T & string
  /**
   * 一覧の上に件数を表示するか
   *
   * @defaultValue true
   */
  showCount?: boolean
}

/**
 * CardList のロジック。項目定義を見出し・本文に振り分け、1 件分の値を表示用の文字列にする。
 *
 * @typeParam T - 一覧 1 件の型
 * @param props - CardList の props
 * @returns 表示に使う値と関数。
 * - `titleField` … `role: 'title'` の項目（なければ undefined）
 * - `subtitleField` … `role: 'subtitle'` の項目（なければ undefined）
 * - `bodyFields` … `role` なしの項目（本文に並べる）
 * - `display(item, field)` … 1 件の 1 項目を表示用文字列にする。`format` があればそれを使い、空（null / undefined / ''）なら `-`
 * - `keyOf(item)` … 1 件の key（`itemKey` の値を文字列にしたもの）
 */
export function useCardList<T>(props: CardListProps<T>) {
  /** `role: 'title'` の項目（カードの見出し。なければ undefined） */
  const titleField = computed(() => props.fields.find((f) => f.role === 'title'))
  /** `role: 'subtitle'` の項目（カードの小見出し。なければ undefined） */
  const subtitleField = computed(() => props.fields.find((f) => f.role === 'subtitle'))
  /** `role` なしの項目（本文に「項目名　値」で並べる） */
  const bodyFields = computed(() => props.fields.filter((f) => !f.role))

  /**
   * 1 件の 1 項目を表示用文字列にする。format があればそれを使い、空（null / undefined / ''）なら `-`。
   *
   * @param item - 一覧の 1 件
   * @param field - 表示する項目（undefined なら空文字）
   */
  function display(item: T, field: CardField<T> | undefined): string {
    if (!field) return ''
    const value = item[field.key]
    if (field.format) return field.format(value, item)
    return value === null || value === undefined || value === '' ? '-' : String(value)
  }

  /** 1 件の key（itemKey の値を文字列にしたもの。v-for の key に使う） */
  const keyOf = (item: T) => String(item[props.itemKey])

  return { titleField, subtitleField, bodyFields, display, keyOf }
}
