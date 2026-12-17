/**
 * 顧客業務の画面用の型（方針書 5.3）。
 * - 入力: 画面用入力インターフェース <業務><画面>Input。項目はすべて必須、未入力は '' または null
 * - 表示: 画面表示用データインターフェース <業務><単位>View。readonly、整形済み、未設定は '-'
 * 通信用の型（api/client/model.ts）はここでは使わない。変換は業務 API（api.ts）が行う。
 *
 * @packageDocumentation
 */
import type { SelectOption } from '@/shared/types'

/** 画面用入力インターフェース: 顧客検索画面の入力項目 */
export interface CustomerSearchInput {
  /** 顧客コード（読み取り画面から入力できる） */
  code: string
  /** 氏名（部分一致） */
  name: string
  /** カナ（部分一致。全角カタカナ） */
  kana: string
  /** 地区（プルダウン。未選択は null） */
  area: string | null
  /** 有効な顧客だけにするか */
  activeOnly: boolean
  /** 最終来店日の開始 'YYYY-MM-DD'、未入力は '' */
  lastVisitFrom: string
  /** 最終来店日の終了 'YYYY-MM-DD'、未入力は '' */
  lastVisitTo: string
  /** 担当者コード（プルダウン。未選択は null） */
  staff: string | null
}

/**
 * 顧客検索の入力項目の初期値を作る（クリア・reset でも使う）。
 *
 * @returns すべて未入力の入力項目（毎回新しいオブジェクト）
 */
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

/**
 * 検索条件のアコーディオンの初期状態（最初のグループだけ開く。方針書 9.1）。
 *
 * @returns 開いておくグループの値の配列（`['basic']`）
 */
export const createCustomerSearchOpenGroups = (): string[] => ['basic']

/** 画面表示用データインターフェース: 顧客一覧のカード 1 件 */
export interface CustomerListItemView {
  /** 顧客ID（コード） */
  readonly id: string
  /** 氏名 */
  readonly name: string
  /** カナ */
  readonly kana: string
  /** 地区 */
  readonly area: string
  /** 未設定は '-' */
  readonly phone: string
  /** 'YYYY/MM/DD'、未設定は '-' */
  readonly lastVisit: string
}

/** 画面表示用データインターフェース: 顧客詳細 */
export interface CustomerDetailView {
  /** 顧客ID（コード） */
  readonly id: string
  /** 氏名 */
  readonly name: string
  /** カナ */
  readonly kana: string
  /** 地区 */
  readonly area: string
  /** 住所。未設定は '-' */
  readonly address: string
  /** 電話番号。未設定は '-' */
  readonly phone: string
  /** 最終来店日 'YYYY/MM/DD'。未設定は '-' */
  readonly lastVisit: string
  /** 次回訪問予定日 'YYYY/MM/DD'。未設定は '-' */
  readonly nextVisit: string
  /** 取引状況の名称（例「取引中」）。マスタにないコードは '-' */
  readonly statusLabel: string
  /** 担当者名。未割り当ては '-' */
  readonly staffName: string
  /** 表示用のメモ。空は '-' */
  readonly memoText: string
  /** お知らせの表示（「する」／「しない」） */
  readonly notifyLabel: string
  // 以下は編集モードで入力欄の初期値に使う値（方針書 11 章）
  /** 取引状況コード（編集の初期値）。空は null */
  readonly statusCode: string | null
  /** 次回訪問予定日（編集の初期値）'YYYY-MM-DD'、未設定は '' */
  readonly nextVisitDateRaw: string
  /** メモ（編集の初期値）。空は '' */
  readonly memo: string
  /** お知らせを送るか（編集の初期値） */
  readonly notify: boolean
}

/** 画面用入力インターフェース: 顧客詳細の編集モードの入力項目 */
export interface CustomerDetailInput {
  /** 取引状況コード（プルダウン。未選択は null） */
  status: string | null
  /** 次回訪問予定日 'YYYY-MM-DD'、未入力は '' */
  nextVisitDate: string
  /** メモ */
  memo: string
  /** お知らせを送るか */
  notify: boolean
}

/**
 * 編集モードに入るときの入力項目の初期値を、表示中の詳細から作る。
 *
 * 「元に戻す」「変更があるか」の比較の基準にもなる。
 *
 * @param view - 表示中の顧客詳細
 * @returns 編集の入力項目（毎回新しいオブジェクト）
 */
export const createCustomerDetailInput = (view: CustomerDetailView): CustomerDetailInput => ({
  status: view.statusCode,
  nextVisitDate: view.nextVisitDateRaw,
  memo: view.memo,
  notify: view.notify,
})

/** 画面表示用データインターフェース: 検索条件・編集のプルダウンの選択肢 */
export interface CustomerOptionsView {
  /** 地区 */
  readonly areas: SelectOption[]
  /** 担当者 */
  readonly staffs: SelectOption[]
  /** 取引状況 */
  readonly statuses: SelectOption[]
}
