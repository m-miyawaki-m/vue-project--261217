import { computed, ref } from 'vue'
import { useRouter, type RouteLocationRaw } from 'vue-router'

/** ボトムシートに並べるメニュー 1 行 */
export interface FooterSheetEntry {
  icon?: string
  label: string
  /** 遷移先（to と onClick はどちらか一方） */
  to?: RouteLocationRaw
  onClick?: () => void
}

/** フッター項目（方針書 4.6）。nav=画面遷移 / sheet=ボトムシートのメニュー / action=画面の関数を実行 */
export type FooterItem =
  | { kind: 'nav'; icon: string; label: string; to: RouteLocationRaw; disabled?: boolean }
  | { kind: 'sheet'; icon: string; label: string; title?: string; entries: FooterSheetEntry[]; disabled?: boolean }
  | {
      kind: 'action'
      icon: string
      label: string
      /** 主な操作。アイコンを primary 色にする（1 画面 1 つまで） */
      emphasis?: boolean
      disabled?: boolean
      loading?: boolean
      onClick: () => void
    }

export const FOOTER_MAX_ITEMS = 5

export interface PageFooterProps {
  items: FooterItem[]
}

export function usePageFooter(props: PageFooterProps) {
  // 1. 依存
  const router = useRouter()

  // 2. 状態
  const sheetOpen = ref(false)
  const activeSheet = ref<Extract<FooterItem, { kind: 'sheet' }> | null>(null)

  // 3. 算出
  const visibleItems = computed(() => {
    if (import.meta.env.DEV && props.items.length > FOOTER_MAX_ITEMS) {
      console.warn(`[PageFooter] フッター項目は最大 ${FOOTER_MAX_ITEMS} 個です。6 個目以降は表示しません。`)
    }
    return props.items.slice(0, FOOTER_MAX_ITEMS)
  })

  // 4. 関数
  function onItemClick(item: FooterItem) {
    if (item.disabled) return
    switch (item.kind) {
      case 'nav':
        router.push(item.to)
        break
      case 'sheet':
        activeSheet.value = item
        sheetOpen.value = true
        break
      case 'action':
        item.onClick()
        break
    }
  }

  function onSheetEntryClick(entry: FooterSheetEntry) {
    // シートを閉じてから遷移／処理する
    sheetOpen.value = false
    if (entry.to) router.push(entry.to)
    else entry.onClick?.()
  }

  // 6. return
  return { visibleItems, sheetOpen, activeSheet, onItemClick, onSheetEntryClick }
}
