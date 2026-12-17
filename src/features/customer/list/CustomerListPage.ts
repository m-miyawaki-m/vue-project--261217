import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { FooterItem } from '@/layouts/PageFooter'
import { homeItem } from '@/layouts/footerPresets'
import { useCustomerStore } from '../store'
import type { CustomerListItemView } from '../types'
import { customerListFields } from './listFields'

export function useCustomerListPage() {
  // 1. 依存
  const router = useRouter()
  // 検索結果はストアに入っているので、一覧では通信しない（詳細から戻っても再検索しない。方針書 6.2）
  const { listItems: rows, searched } = storeToRefs(useCustomerStore())

  // 4. 関数
  function onSelect(item: CustomerListItemView) {
    router.push({ name: 'customer-detail', params: { id: item.id } })
  }

  const footerItems: FooterItem[] = [
    homeItem,
    { kind: 'nav', icon: 'mdi-magnify', label: '検索', to: { name: 'customer-search' } },
  ]

  // 6. return
  return { rows, searched, fields: customerListFields, footerItems, onSelect }
}
