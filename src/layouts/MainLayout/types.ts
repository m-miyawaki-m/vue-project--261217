/**
 * MainLayout（全画面共通のレイアウト。header / main / footer。方針書 4 章）で使う型と定数。
 *
 * ページ（`features/<業務>/pages/.../index.vue`）や画面ロジック（`composables/useXxx.ts`）は、
 * フッター項目の型 {@link FooterItem} をここから import する。
 *
 * @packageDocumentation
 */
import type { RouteLocationRaw } from 'vue-router'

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
 * 画面の `.ts` で `computed<FooterItem[]>` として定義し、MainLayout の `footerItems` に渡す。最大 5 個。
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

/** MainFooter の props */
export interface MainFooterProps {
  /** フッター項目（先頭から最大 {@link FOOTER_MAX_ITEMS} 個を表示） */
  items: FooterItem[]
}

/** MainHeader の props（全画面共通のヘッダー。MainLayout がそのまま渡す） */
export interface MainHeaderProps {
  /** ヘッダーのタイトル。省略時は route.meta.title */
  title?: string
  /**
   * 戻るボタンを出すか（App 画面・Home は false）
   *
   * @defaultValue true
   */
  showBack?: boolean
  /**
   * true でヘッダー下に進捗バー（callApi の通信中も自動で出る）
   *
   * @defaultValue false
   */
  loading?: boolean
}

/** MainLayout の props（ヘッダーの項目 {@link MainHeaderProps} ＋フッター項目） */
export interface MainLayoutProps extends MainHeaderProps {
  /** フッター項目（方針書 4.6）。省略または空ならフッターを出さない */
  footerItems?: FooterItem[]
}
