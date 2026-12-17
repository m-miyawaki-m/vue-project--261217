/**
 * 通信用の型（リクエスト／レスポンス）。将来 orval の生成物に置き換える（方針書 13 章）。
 * 画面（.ts）とストアからは import しない。変換は業務 API（features/<業務>/api.ts）だけで行う。
 */

export interface CustomerDto {
  id: string
  name: string
  kana: string
  area: string
  phone?: string
  address?: string
  /** 'YYYY-MM-DD' */
  lastVisitDate?: string
  /** 'YYYY-MM-DD' */
  nextVisitDate?: string
  /** '1'=取引中 / '2'=休止 / '9'=取引終了 */
  status: string
  staffCode?: string
  memo?: string
  notify: boolean
  active: boolean
}

export interface GetCustomersParams {
  code?: string
  name?: string
  kana?: string
  area?: string
  activeOnly?: boolean
  lastVisitFrom?: string
  lastVisitTo?: string
  staffCode?: string
}

export interface CustomerListResponse {
  items: CustomerDto[]
}

export interface UpdateCustomerBody {
  status: string
  nextVisitDate?: string
  memo: string
  notify: boolean
}

export interface CodeNameDto {
  code: string
  name: string
}

export interface CustomerMastersResponse {
  areas: CodeNameDto[]
  staffs: CodeNameDto[]
  statuses: CodeNameDto[]
}

export interface LinkCustomerTagsBody {
  tags: { type: string; value: string }[]
}
