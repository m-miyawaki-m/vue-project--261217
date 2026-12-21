/**
 * MainFooter（全画面共通のフッター。方針書 4.6）の画面ロジック。型は ../types.ts。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { FOOTER_MAX_ITEMS, type FooterItem, type FooterSheetEntry, type MainFooterProps } from '../types'

/**
 * MainFooter のロジック。項目の数を制限し、押された項目の種類に応じて遷移・シート表示・関数実行を振り分ける。
 *
 * @param props - MainFooter の props
 * @returns 表示に使う値と操作。
 * - `visibleItems` … 表示する項目（先頭から最大 5 個）
 * - `sheetOpen` … ボトムシートを開いているか
 * - `activeSheet` … 開いているシートの項目（`kind: 'sheet'`。なければ null）
 * - `onItemClick(item)` … 項目が押されたとき。disabled なら何もしない。nav は遷移、sheet はシートを開く、action は onClick を呼ぶ
 * - `onSheetEntryClick(entry)` … シートの行が押されたとき。シートを閉じてから遷移、または onClick を呼ぶ
 */
export function useMainFooter(props: MainFooterProps) {
  // 1. 依存
  const router = useRouter()

  // 2. 状態
  /** ボトムシートを開いているか */
  const sheetOpen = ref(false)
  /** 開いているシートの項目（kind: 'sheet'。なければ null） */
  const activeSheet = ref<Extract<FooterItem, { kind: 'sheet' }> | null>(null)

  // 3. 算出
  /** 表示する項目（先頭から最大 FOOTER_MAX_ITEMS 個。超えたら開発時だけ警告） */
  const visibleItems = computed(() => {
    if (import.meta.env.DEV && props.items.length > FOOTER_MAX_ITEMS) {
      console.warn(`[MainFooter] フッター項目は最大 ${FOOTER_MAX_ITEMS} 個です。6 個目以降は表示しません。`)
    }
    return props.items.slice(0, FOOTER_MAX_ITEMS)
  })

  // 4. 関数
  /**
   * 項目が押されたとき: disabled なら何もしない。nav は遷移、sheet はシートを開く、action は onClick を呼ぶ。
   *
   * @param item - 押された項目
   */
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

  /**
   * シートの行が押されたとき: シートを閉じてから、遷移（to）または onClick を呼ぶ。
   *
   * @param entry - 押された行
   */
  function onSheetEntryClick(entry: FooterSheetEntry) {
    // シートを閉じてから遷移／処理する
    sheetOpen.value = false
    if (entry.to) router.push(entry.to)
    else entry.onClick?.()
  }

  // 6. return
  return { visibleItems, sheetOpen, activeSheet, onItemClick, onSheetEntryClick }
}
