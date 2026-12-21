/**
 * MainLayout（全画面共通のレイアウト。header / main / footer。方針書 4 章）の部品で使う型と定数。
 *
 * ページは型を import しなくてよい（部品をテンプレートに並べるだけ）。部品の props の型と、
 * フッターのボトムシート（FooterSheet）が中の行（SheetItem）に渡す値の型を置く。
 *
 * @packageDocumentation
 */
import type { InjectionKey } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/** フッターに並べる項目の目安の最大数（見た目が崩れないように 5 個まで。方針書 4.6） */
export const FOOTER_MAX_ITEMS = 5

/** MainHeader の props（全画面共通のヘッダー） */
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
   * ヘルプボタンを出すか（右上。押すとこの画面のヘルプをダイアログで出す。今は仮実装）
   *
   * @defaultValue true
   */
  showHelp?: boolean
  /**
   * true でヘッダー下に進捗バー（callApi の通信中も自動で出る）
   *
   * @defaultValue false
   */
  loading?: boolean
}

/** フッターの 1 項目に共通の props（アイコン＋小さな文言のボタン） */
export interface FooterButtonProps {
  /** アイコン（mdi-xxx） */
  icon: string
  /** アイコンの下の小さな文言 */
  label: string
  /**
   * true で押せなくする
   *
   * @defaultValue false
   */
  disabled?: boolean
}

/** FooterNav の props（押すと画面遷移するフッター項目） */
export interface FooterNavProps extends FooterButtonProps {
  /** 遷移先（`{ name: 'customer-list' }` のようにルート名で書く） */
  to: RouteLocationRaw
}

/** FooterAction の props（押すとページの関数を呼ぶフッター項目） */
export interface FooterActionProps extends FooterButtonProps {
  /**
   * 主な操作（検索・保存など）。アイコンを primary 色にする（1 画面 1 つまで）
   *
   * @defaultValue false
   */
  primary?: boolean
  /**
   * 処理中の表示（アイコンがくるくる回り、押せなくなる）
   *
   * @defaultValue false
   */
  loading?: boolean
}

/** FooterSheet の props（押すとボトムシートでメニューを開くフッター項目） */
export interface FooterSheetProps extends FooterButtonProps {
  /** シートの見出し（省略すると出さない） */
  title?: string
}

/** SheetItem の props（ボトムシートのメニュー 1 行） */
export interface SheetItemProps {
  /** 行の文言 */
  label: string
  /** 行頭のアイコン（mdi-xxx）。選択中の印（mdi-check）などに使う */
  icon?: string
  /** 遷移先（省略すると遷移せず、click だけを知らせる） */
  to?: RouteLocationRaw
}

/** FooterSheet が中の SheetItem に渡すもの（provide / inject） */
export interface FooterSheetContext {
  /** シートを閉じる（行を押したときに SheetItem が呼ぶ） */
  close: () => void
}

/** FooterSheet → SheetItem の受け渡しに使うキー */
export const FOOTER_SHEET_KEY: InjectionKey<FooterSheetContext> = Symbol('footerSheet')
