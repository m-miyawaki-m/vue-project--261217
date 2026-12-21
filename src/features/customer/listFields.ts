/**
 * 顧客一覧のカードの表示項目（方針書 10.1）。
 *
 * @packageDocumentation
 */
import type { CardField } from '@/components/ui/CardList'
import type { CustomerListItemView } from './types'

/** 顧客一覧のカードに出す項目（増減・並べ替えはこの配列だけを変える。方針書 10.1） */
export const customerListFields: CardField<CustomerListItemView>[] = [
  { key: 'name', label: '氏名', role: 'title' },
  { key: 'kana', label: 'カナ', role: 'subtitle' },
  { key: 'id', label: '顧客ID' },
  { key: 'area', label: '地域' },
  { key: 'phone', label: '電話番号' },
  { key: 'lastVisit', label: '最終来店日' },
]
