/**
 * 顧客業務の画面用の型（方針書 5.3）。
 * - 入力: 画面用入力インターフェース <業務><画面>Input。項目はすべて必須、未入力は '' または null
 * - 表示: 画面表示用データインターフェース <業務><単位>View。readonly、整形済み、未設定は '-'
 * 通信用の型（api/client/model.ts）はここでは使わない。
 */
import type { SelectOption } from '@/shared/types'

/** 画面用入力インターフェース: 顧客検索画面の入力項目 */
export interface CustomerSearchInput {
  /** 顧客コード（読み取り画面から入力できる） */
  code: string
  name: string
  kana: string
  area: string | null
  activeOnly: boolean
  /** 'YYYY-MM-DD'、未入力は '' */
  lastVisitFrom: string
  lastVisitTo: string
  staff: string | null
}

export const createCustomerSearchInput = (): CustomerSearchInput => ({
  code: '',
  name: '',
  kana: '',
  area: null,
  activeOnly: false,
  lastVisitFrom: '',
  lastVisitTo: '',
  staff: null,
})

/** 検索条件のアコーディオンの初期状態（最初のグループだけ開く。方針書 9.1） */
export const createCustomerSearchOpenGroups = (): string[] => ['basic']

/** 画面表示用データインターフェース: 顧客一覧のカード 1 件 */
export interface CustomerListItemView {
  readonly id: string
  readonly name: string
  readonly kana: string
  readonly area: string
  /** 未設定は '-' */
  readonly phone: string
  /** 'YYYY/MM/DD'、未設定は '-' */
  readonly lastVisit: string
}

/** 画面表示用データインターフェース: 顧客詳細 */
export interface CustomerDetailView {
  readonly id: string
  readonly name: string
  readonly kana: string
  readonly area: string
  readonly address: string
  readonly phone: string
  readonly lastVisit: string
  readonly nextVisit: string
  readonly statusLabel: string
  readonly staffName: string
  readonly memoText: string
  readonly notifyLabel: string
  // 以下は編集モードで入力欄の初期値に使う値（方針書 11 章）
  readonly statusCode: string | null
  /** 'YYYY-MM-DD'、未設定は '' */
  readonly nextVisitDateRaw: string
  readonly memo: string
  readonly notify: boolean
}

/** 画面用入力インターフェース: 顧客詳細の編集モードの入力項目 */
export interface CustomerDetailInput {
  status: string | null
  /** 'YYYY-MM-DD'、未入力は '' */
  nextVisitDate: string
  memo: string
  notify: boolean
}

export const createCustomerDetailInput = (view: CustomerDetailView): CustomerDetailInput => ({
  status: view.statusCode,
  nextVisitDate: view.nextVisitDateRaw,
  memo: view.memo,
  notify: view.notify,
})

/** 画面表示用データインターフェース: 検索条件・編集のプルダウンの選択肢 */
export interface CustomerOptionsView {
  readonly areas: SelectOption[]
  readonly staffs: SelectOption[]
  readonly statuses: SelectOption[]
}
