/**
 * 顧客の通信用メソッド（仮実装。モックデータを返す）。
 * 関数名・戻り値の形は orval の生成物に合わせてあり、将来はこのファイルごと置き換える（方針書 13.3）。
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

const customers: CustomerDto[] = [
  { id: 'C-000001', name: '山田 太郎', kana: 'ヤマダ タロウ', area: '関東', phone: '03-0000-0001', address: '東京都千代田区1-1-1', lastVisitDate: '2026-12-01', nextVisitDate: '2026-12-20', status: '1', staffCode: 'S01', memo: '', notify: true, active: true },
  { id: 'C-000002', name: '佐藤 花子', kana: 'サトウ ハナコ', area: '近畿', phone: '06-0000-0002', address: '大阪府大阪市北区2-2-2', lastVisitDate: '2026-11-15', status: '1', staffCode: 'S02', memo: '午前中の訪問を希望', notify: false, active: true },
  { id: 'C-000003', name: '鈴木 一郎', kana: 'スズキ イチロウ', area: '中部', address: '愛知県名古屋市中区3-3-3', status: '2', memo: '', notify: false, active: false },
  { id: 'C-000004', name: '高橋 美咲', kana: 'タカハシ ミサキ', area: '関東', phone: '045-000-0004', address: '神奈川県横浜市西区4-4-4', lastVisitDate: '2026-10-30', nextVisitDate: '2027-01-10', status: '1', staffCode: 'S01', memo: '', notify: true, active: true },
  { id: 'C-000005', name: '田中 健', kana: 'タナカ ケン', area: '九州', phone: '092-000-0005', address: '福岡県福岡市博多区5-5-5', lastVisitDate: '2026-09-12', status: '9', memo: '2026年9月で取引終了', notify: false, active: false },
  { id: 'C-000006', name: '伊藤 さくら', kana: 'イトウ サクラ', area: '東北', phone: '022-000-0006', address: '宮城県仙台市青葉区6-6-6', lastVisitDate: '2026-12-10', status: '1', staffCode: 'S03', memo: '', notify: true, active: true },
]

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

const findById = (id: string) => customers.find((c) => c.id === id)

const inRange = (date: string | undefined, from?: string, to?: string) =>
  (!from || (date ?? '') >= from) && (!to || (date ?? '9999') <= to)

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

export async function getCustomer(id: string) {
  const found = findById(id)
  if (!found) throw new ApiError(404, `customer ${id} not found`)
  return mockResponse<CustomerDto>(structuredClone(found))
}

export async function updateCustomer(id: string, body: UpdateCustomerBody) {
  const found = findById(id)
  if (!found) throw new ApiError(404, `customer ${id} not found`)
  Object.assign(found, body)
  return mockResponse<CustomerDto>(structuredClone(found))
}

export async function getCustomerMasters() {
  return mockResponse<CustomerMastersResponse>(structuredClone(masters))
}

export async function linkCustomerTags(id: string, body: LinkCustomerTagsBody) {
  if (!findById(id)) throw new ApiError(404, `customer ${id} not found`)
  linkedTags.set(id, [...(linkedTags.get(id) ?? []), ...body.tags])
  return mockResponse<void>(undefined)
}
