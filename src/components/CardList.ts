import { computed } from 'vue'

/** 一覧カードに出す項目の定義（方針書 10.1） */
export interface CardField<T> {
  /** 表示する項目 */
  key: keyof T & string
  /** 項目名 */
  label: string
  /** 表示形式。通常は View への変換時に整形済みなので不要 */
  format?: (value: T[keyof T], item: T) => string
  /** カードの見出しに使う項目（省略時は本文に「項目名  値」で表示） */
  role?: 'title' | 'subtitle'
}

export interface CardListProps<T> {
  items: T[]
  fields: CardField<T>[]
  /** 1 件を識別する項目名（例 'id'） */
  itemKey: keyof T & string
  /** 一覧の上に件数を表示するか（既定 true） */
  showCount?: boolean
}

export function useCardList<T>(props: CardListProps<T>) {
  const titleField = computed(() => props.fields.find((f) => f.role === 'title'))
  const subtitleField = computed(() => props.fields.find((f) => f.role === 'subtitle'))
  const bodyFields = computed(() => props.fields.filter((f) => !f.role))

  function display(item: T, field: CardField<T> | undefined): string {
    if (!field) return ''
    const value = item[field.key]
    if (field.format) return field.format(value, item)
    return value === null || value === undefined || value === '' ? '-' : String(value)
  }

  const keyOf = (item: T) => String(item[props.itemKey])

  return { titleField, subtitleField, bodyFields, display, keyOf }
}
