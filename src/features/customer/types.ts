/**
 * 顧客業務の型（PoC。方針書 6.5）。
 *
 * - 共通の型（{@link Customer}・{@link CustomerCondition}）はここに 1 回だけ書き、各ページのモデルが中に含める
 * - ページごとのモデル（{@link CustomerSearchModel}・{@link CustomerListModel}・{@link CustomerDetailModel}）は、
 *   そのページが持つ値を 1 つにまとめたもの。子・孫の部品には、その一部を v-model で渡す
 * - ページの間で渡すのは小さな型だけ（検索→一覧は CustomerCondition を URL のクエリで、一覧→詳細は顧客 ID を URL で）
 *
 * @packageDocumentation
 */
import type { CardField } from '@/components/ui/CardList'

/** 顧客 1 件（見本データの形。画面はこのまま表示する。未登録の項目は '-'） */
export interface Customer {
  /** 顧客ID（例: 'C-000001'） */
  id: string
  /** 氏名 */
  name: string
  /** カナ */
  kana: string
  /** 地域 */
  area: string
  /** 電話番号（未登録は '-'） */
  phone: string
  /** 住所 */
  address: string
  /** 最終来店日（YYYY/MM/DD。未来店は '-'） */
  lastVisit: string
  /** 担当者（未設定は '-'） */
  staff: string
  /** 状態（取引中・休止・取引終了） */
  status: string
  /** 次回訪問日（YYYY/MM/DD。未定は空文字） */
  nextVisit: string
  /** 対応メモ */
  memo: string
  /** 訪問前に通知するか */
  notify: boolean
}

/** 検索条件（検索ページで入力し、一覧ページへ URL のクエリで渡す。未入力は空文字・null・false） */
export interface CustomerCondition {
  /** 顧客コード（部分一致） */
  code: string
  /** 氏名（部分一致） */
  name: string
  /** カナ（部分一致） */
  kana: string
  /** 地域（未選択は null） */
  area: string | null
  /** 取引中のみ */
  activeOnly: boolean
  /** 最終来店日（から）。YYYY/MM/DD */
  lastVisitFrom: string
  /** 最終来店日（まで）。YYYY/MM/DD */
  lastVisitTo: string
  /** 担当者（未選択は null） */
  staff: string | null
}

/** 検索ページのモデル（ページが持つ値のすべて） */
export interface CustomerSearchModel {
  /** 検索条件（子の CustomerConditionForm に v-model で渡す） */
  condition: CustomerCondition
  /** 開いているアコーディオンのグループ（'basic' / 'detail'） */
  openGroups: string[]
}

/** 一覧ページのモデル（ページが持つ値のすべて） */
export interface CustomerListModel {
  /** 検索ページから受け取った条件 */
  condition: CustomerCondition
  /** 一覧に出す顧客（条件で絞り込んだ結果） */
  rows: Customer[]
  /** カードの表示項目（ここを変えるとカードに出る項目が変わる） */
  fields: CardField<Customer>[]
}

/** 詳細ページのモデル（ページが持つ値のすべて） */
export interface CustomerDetailModel {
  /** 表示中の顧客（見つからなければ undefined） */
  customer: Customer | undefined
  /** 編集中の値（表示モードでは null。子の CustomerEditForm に v-model で渡す） */
  input: Customer | null
}
