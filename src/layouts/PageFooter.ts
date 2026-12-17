/**
 * PageFooter（全画面共通のフッター。方針書 4.6）の型と画面ロジック。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { useRouter, type RouteLocationRaw } from 'vue-router'

/** ボトムシートに並べるメニュー 1 行（`kind: 'sheet'` の `entries` の 1 要素） */
export interface FooterSheetEntry {
  /** 行頭のアイコン（mdi-xxx）。選択中の印（mdi-check）などに使う */
  icon?: string
  /** 行の文言 */
  label: string
  /** 遷移先（to と onClick はどちらか一方） */
  to?: RouteLocationRaw
  /** 押したときの処理（to と onClick はどちらか一方）。シートを閉じてから呼ばれる */
  onClick?: () => void
}

/**
 * フッター項目 1 つ（方針書 4.6）。`kind` で 3 種類に分かれる。
 *
 * | kind | 押したとき | 固有の項目 |
 * | --- | --- | --- |
 * | `nav` | `to` へ画面遷移 | `to` |
 * | `sheet` | ボトムシートでメニューを開く | `title`（シートの見出し）・`entries`（メニュー行） |
 * | `action` | 画面の関数 `onClick` を実行 | `onClick`・`emphasis`（主操作）・`loading` |
 *
 * 共通の項目は `icon`（mdi-xxx）・`label`（アイコン下の小さな文言）・`disabled`（押せなくする）。
 * 画面の `.ts` で `computed<FooterItem[]>` として定義し、PageLayout の `footerItems` に渡す。最大 5 個。
 *
 * @example
 * ```ts
 * const footerItems = computed<FooterItem[]>(() => [
 *   homeItem,
 *   { kind: 'action', icon: 'mdi-eraser', label: 'クリア', onClick: onClear },
 *   { kind: 'action', icon: 'mdi-magnify', label: '検索', emphasis: true, loading: loading.value, onClick: onSearch },
 * ])
 * ```
 */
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
      /** 処理中の表示（アイコンがくるくる回り、押せなくなる） */
      loading?: boolean
      /** 押したときに呼ぶ画面の関数 */
      onClick: () => void
    }

/** フッターに並べられる項目の最大数。これを超えた分は表示しない（開発時は警告を出す） */
export const FOOTER_MAX_ITEMS = 5

/** PageFooter の props */
export interface PageFooterProps {
  /** フッター項目（先頭から最大 {@link FOOTER_MAX_ITEMS} 個を表示） */
  items: FooterItem[]
}

/**
 * PageFooter のロジック。項目の数を制限し、押された項目の種類に応じて遷移・シート表示・関数実行を振り分ける。
 *
 * @param props - PageFooter の props
 * @returns 表示に使う値と操作。
 * - `visibleItems` … 表示する項目（先頭から最大 5 個）
 * - `sheetOpen` … ボトムシートを開いているか
 * - `activeSheet` … 開いているシートの項目（`kind: 'sheet'`。なければ null）
 * - `onItemClick(item)` … 項目が押されたとき。disabled なら何もしない。nav は遷移、sheet はシートを開く、action は onClick を呼ぶ
 * - `onSheetEntryClick(entry)` … シートの行が押されたとき。シートを閉じてから遷移、または onClick を呼ぶ
 */
export function usePageFooter(props: PageFooterProps) {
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
      console.warn(`[PageFooter] フッター項目は最大 ${FOOTER_MAX_ITEMS} 個です。6 個目以降は表示しません。`)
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
