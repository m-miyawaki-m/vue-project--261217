/**
 * 顧客の通信用メソッド（仮実装。モックデータを返す）。
 *
 * 関数名・引数・戻り値の形は orval の生成物に合わせてあり、実 API ができたらこのファイルごと置き換える（方針書 13.3）。
 * モックデータはモジュール内の配列に持ち、更新系はその配列を直接書き換える（ページを再読み込みすると元に戻る）。
 *
 * @remarks
 * - 業務ロジックからは直接呼ばない。必ず業務 API（`features/customer/api.ts`）が `callApi()` で包んで呼ぶ。
 * - 見つからないときは実サーバーと同じく HTTP 404 相当の {@link ApiError} を投げる。
 *
 * @packageDocumentation
 */
import { ApiError } from '@/shared/api/ApiError'
import { mockResponse } from './mock'
import type {
  CustomerDto,
  CustomerListResponse,
  CustomerMastersResponse,
  GetCustomersParams,
  LinkCustomerTagsBody,
  UpdateCustomerBody,
} from './model'

/** 顧客のモックデータ（更新系で書き換わる） */
const customers: CustomerDto[] = [
  { id: 'C-000001', name: '山田 太郎', kana: 'ヤマダ タロウ', area: '関東', phone: '03-0000-0001', address: '東京都千代田区1-1-1', lastVisitDate: '2026-12-01', nextVisitDate: '2026-12-20', status: '1', staffCode: 'S01', memo: '', notify: true, active: true },
  { id: 'C-000002', name: '佐藤 花子', kana: 'サトウ ハナコ', area: '近畿', phone: '06-0000-0002', address: '大阪府大阪市北区2-2-2', lastVisitDate: '2026-11-15', status: '1', staffCode: 'S02', memo: '午前中の訪問を希望', notify: false, active: true },
  { id: 'C-000003', name: '鈴木 一郎', kana: 'スズキ イチロウ', area: '中部', address: '愛知県名古屋市中区3-3-3', status: '2', memo: '', notify: false, active: false },
  { id: 'C-000004', name: '高橋 美咲', kana: 'タカハシ ミサキ', area: '関東', phone: '045-000-0004', address: '神奈川県横浜市西区4-4-4', lastVisitDate: '2026-10-30', nextVisitDate: '2027-01-10', status: '1', staffCode: 'S01', memo: '', notify: true, active: true },
  { id: 'C-000005', name: '田中 健', kana: 'タナカ ケン', area: '九州', phone: '092-000-0005', address: '福岡県福岡市博多区5-5-5', lastVisitDate: '2026-09-12', status: '9', memo: '2026年9月で取引終了', notify: false, active: false },
  { id: 'C-000006', name: '伊藤 さくら', kana: 'イトウ サクラ', area: '東北', phone: '022-000-0006', address: '宮城県仙台市青葉区6-6-6', lastVisitDate: '2026-12-10', status: '1', staffCode: 'S03', memo: '', notify: true, active: true },
]

/** マスタのモックデータ */
const masters: CustomerMastersResponse = {
  areas: ['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州'].map((a) => ({ code: a, name: a })),
  staffs: [
    { code: 'S01', name: '営業 一課 青木' },
    { code: 'S02', name: '営業 二課 井上' },
    { code: 'S03', name: '営業 三課 上田' },
  ],
  statuses: [
    { code: '1', name: '取引中' },
    { code: '2', name: '休止' },
    { code: '9', name: '取引終了' },
  ],
}

/** 紐づけ済みのタグ（仮のメモリ保存） */
const linkedTags = new Map<string, LinkCustomerTagsBody['tags']>()

/** 顧客コードでモックデータを 1 件探す（見つからなければ undefined） */
const findById = (id: string) => customers.find((c) => c.id === id)

/**
 * 日付が範囲内か（`'YYYY-MM-DD'` の文字列比較）。
 * from / to を省略した側は制限なし。日付がない顧客は、from 指定時は範囲外、to だけの指定時は範囲外として扱う。
 */
const inRange = (date: string | undefined, from?: string, to?: string) =>
  (!from || (date ?? '') >= from) && (!to || (date ?? '9999') <= to)

/**
 * 顧客を検索する（`GET /customers`）。
 *
 * 指定された条件をすべて満たす顧客を返す（AND 検索）。文字列項目は部分一致、地区・担当者は完全一致、
 * 最終来店日は from〜to の範囲（両端を含む）で絞り込む。
 *
 * @param params - 検索条件。省略した項目は条件に使わない
 * @returns 応答（`data.items` に条件に合う顧客。0 件なら空配列）
 */
export async function getCustomers(params: GetCustomersParams) {
  const items = customers.filter(
    (c) =>
      (!params.code || c.id.includes(params.code)) &&
      (!params.name || c.name.includes(params.name)) &&
      (!params.kana || c.kana.includes(params.kana)) &&
      (!params.area || c.area === params.area) &&
      (!params.activeOnly || c.active) &&
      (!params.staffCode || c.staffCode === params.staffCode) &&
      inRange(c.lastVisitDate, params.lastVisitFrom, params.lastVisitTo),
  )
  return mockResponse<CustomerListResponse>({ items: structuredClone(items) })
}

/**
 * 顧客を 1 件取得する（`GET /customers/{id}`）。
 *
 * @param id - 顧客コード
 * @returns 応答（`data` に顧客 1 件）
 * @throws {@link shared/api/ApiError!ApiError | ApiError} 顧客が見つからないとき（status 404）
 */
export async function getCustomer(id: string) {
  const found = findById(id)
  if (!found) throw new ApiError(404, `customer ${id} not found`)
  return mockResponse<CustomerDto>(structuredClone(found))
}

/**
 * 顧客を更新する（`PUT /customers/{id}`）。
 *
 * 本文に含まれる項目だけを上書きし、更新後の顧客を返す。
 *
 * @param id - 顧客コード
 * @param body - 更新する項目（詳細画面の編集モードで変えられる項目だけ）
 * @returns 応答（`data` に更新後の顧客 1 件）
 * @throws {@link shared/api/ApiError!ApiError | ApiError} 顧客が見つからないとき（status 404）
 */
export async function updateCustomer(id: string, body: UpdateCustomerBody) {
  const found = findById(id)
  if (!found) throw new ApiError(404, `customer ${id} not found`)
  Object.assign(found, body)
  return mockResponse<CustomerDto>(structuredClone(found))
}

/**
 * 顧客画面で使うマスタ（地区・担当者・取引状況）を取得する（`GET /customers/masters`）。
 *
 * @returns 応答（`data` にマスタ一式）
 */
export async function getCustomerMasters() {
  return mockResponse<CustomerMastersResponse>(structuredClone(masters))
}

/**
 * 顧客にタグ（読み取った値）を紐づける（`POST /customers/{id}/tags`）。
 *
 * 既に紐づいているタグの後ろに追加する（重複は除かない）。紐づけ画面の顧客用ハンドラーから呼ばれる。
 *
 * @param id - 顧客コード
 * @param body - 紐づけるタグの一覧
 * @returns 応答（本文なし）
 * @throws {@link shared/api/ApiError!ApiError | ApiError} 顧客が見つからないとき（status 404）
 */
export async function linkCustomerTags(id: string, body: LinkCustomerTagsBody) {
  if (!findById(id)) throw new ApiError(404, `customer ${id} not found`)
  linkedTags.set(id, [...(linkedTags.get(id) ?? []), ...body.tags])
  return mockResponse<void>(undefined)
}
