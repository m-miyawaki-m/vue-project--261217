/**
 * 通信用の型（リクエスト／レスポンス）。
 *
 * サーバーとやり取りする JSON の形そのもの。将来は OpenAPI 定義から orval で生成したものに置き換える（方針書 13 章）。
 *
 * @remarks
 * 画面（`.ts`）とストアからは import しない。画面用の型（`XxxInput` / `XxxView`）との変換は
 * 業務 API（`features/<業務>/api.ts`）だけで行う（方針書 5.3）。
 *
 * @packageDocumentation
 */

/** 顧客 1 件（サーバーが返す形） */
export interface CustomerDto {
  /** 顧客コード（例 `'C-000001'`）。一意 */
  id: string
  /** 氏名（姓と名の間は半角スペース） */
  name: string
  /** 氏名のカナ（全角カタカナ） */
  kana: string
  /** 地区名（マスタ `areas` の code） */
  area: string
  /** 電話番号（ハイフン付き）。未登録なら省略 */
  phone?: string
  /** 住所。未登録なら省略 */
  address?: string
  /** 最終来店日 `'YYYY-MM-DD'`。来店がなければ省略 */
  lastVisitDate?: string
  /** 次回訪問予定日 `'YYYY-MM-DD'`。予定がなければ省略 */
  nextVisitDate?: string
  /** 取引状況コード。`'1'`=取引中 / `'2'`=休止 / `'9'`=取引終了（マスタ `statuses`） */
  status: string
  /** 担当者コード（マスタ `staffs` の code）。未割り当てなら省略 */
  staffCode?: string
  /** メモ（自由入力）。なければ空文字 */
  memo?: string
  /** お知らせを送るか */
  notify: boolean
  /** 有効な顧客か（取引終了・休止なら false） */
  active: boolean
}

/** 顧客検索（`getCustomers`）のクエリパラメータ。省略した項目は条件に使わない */
export interface GetCustomersParams {
  /** 顧客コード（部分一致） */
  code?: string
  /** 氏名（部分一致） */
  name?: string
  /** カナ（部分一致） */
  kana?: string
  /** 地区（完全一致） */
  area?: string
  /** true なら有効な顧客だけ */
  activeOnly?: boolean
  /** 最終来店日の開始 `'YYYY-MM-DD'`（この日を含む） */
  lastVisitFrom?: string
  /** 最終来店日の終了 `'YYYY-MM-DD'`（この日を含む） */
  lastVisitTo?: string
  /** 担当者コード（完全一致） */
  staffCode?: string
}

/** 顧客検索の応答 */
export interface CustomerListResponse {
  /** 条件に合う顧客（並び順はサーバーのまま） */
  items: CustomerDto[]
}

/** 顧客更新（`updateCustomer`）のリクエスト本文。詳細画面の編集モードで変えられる項目だけを送る */
export interface UpdateCustomerBody {
  /** 取引状況コード */
  status: string
  /** 次回訪問予定日 `'YYYY-MM-DD'`。予定を消すときは省略 */
  nextVisitDate?: string
  /** メモ（空文字で消す） */
  memo: string
  /** お知らせを送るか */
  notify: boolean
}

/** コードと名称の組（マスタ 1 件） */
export interface CodeNameDto {
  /** コード（サーバーとやり取りする値） */
  code: string
  /** 名称（画面に出す文言） */
  name: string
}

/** 顧客画面で使うマスタ一式（`getCustomerMasters` の応答） */
export interface CustomerMastersResponse {
  /** 地区 */
  areas: CodeNameDto[]
  /** 担当者 */
  staffs: CodeNameDto[]
  /** 取引状況 */
  statuses: CodeNameDto[]
}

/** 顧客へのタグ紐づけ（`linkCustomerTags`）のリクエスト本文 */
export interface LinkCustomerTagsBody {
  /**
   * 紐づけるタグの一覧。
   * `type` は読み取りモード（`'barcode'` `'qr'` `'ocr'` `'rfid'`）、`value` は読み取った値。
   */
  tags: { type: string; value: string }[]
}
