/**
 * 顧客業務の業務ロジック（方針書 13.5）。
 * 通信用メソッドを callApi で包んで呼び、画面用の型（Input / View）と通信用の型を変換する。
 * 画面の状態やストアは触らない（結果をストアに入れるのは画面 .ts）。
 */
import { callApi, type ApiResult } from '@/shared/api/callApi'
import {
  getCustomer,
  getCustomerMasters,
  getCustomers,
  linkCustomerTags as postCustomerTags,
  updateCustomer,
} from '@/api/client/customer'
import type { CodeNameDto, CustomerDto, CustomerMastersResponse } from '@/api/client/model'
import type { ScanItem } from '@/shared/scan/types'
import type {
  CustomerDetailInput,
  CustomerDetailView,
  CustomerListItemView,
  CustomerOptionsView,
  CustomerSearchInput,
} from './types'

const NONE = '-'

/** マスタはめったに変わらないので 1 回だけ取得して使い回す */
let mastersCache: CustomerMastersResponse | null = null

async function loadMasters(): Promise<ApiResult<CustomerMastersResponse>> {
  if (mastersCache) return { ok: true, data: mastersCache }
  const result = await callApi(() => getCustomerMasters())
  if (result.ok) mastersCache = result.data
  return result
}

/** 検索条件・編集で使うプルダウンの選択肢 */
export async function getCustomerOptions(): Promise<ApiResult<CustomerOptionsView>> {
  const result = await loadMasters()
  if (!result.ok) return result
  return { ok: true, data: toOptionsView(result.data) }
}

/** 顧客を検索する（一覧カード用の View の配列を返す） */
export async function searchCustomers(cond: CustomerSearchInput): Promise<ApiResult<CustomerListItemView[]>> {
  const result = await callApi(() =>
    getCustomers({
      code: cond.code || undefined,
      name: cond.name || undefined,
      kana: cond.kana || undefined,
      area: cond.area ?? undefined,
      activeOnly: cond.activeOnly,
      lastVisitFrom: toApiDate(cond.lastVisitFrom),
      lastVisitTo: toApiDate(cond.lastVisitTo),
      staffCode: cond.staff ?? undefined,
    }),
  )
  if (!result.ok) return result
  return { ok: true, data: result.data.items.map(toListItemView) }
}

/** 顧客詳細を取得する */
export async function getCustomerDetail(id: string): Promise<ApiResult<CustomerDetailView>> {
  const [masters, result] = await Promise.all([loadMasters(), callApi(() => getCustomer(id))])
  if (!masters.ok) return masters
  if (!result.ok) return result
  return { ok: true, data: toDetailView(result.data, masters.data) }
}

/** 顧客詳細の編集内容を保存し、更新後の View を返す */
export async function saveCustomerDetail(id: string, input: CustomerDetailInput): Promise<ApiResult<CustomerDetailView>> {
  const [masters, result] = await Promise.all([
    loadMasters(),
    callApi(() =>
      updateCustomer(id, {
        status: input.status ?? '',
        nextVisitDate: toApiDate(input.nextVisitDate),
        memo: input.memo,
        notify: input.notify,
      }),
    ),
  ])
  if (!masters.ok) return masters
  if (!result.ok) return result
  return { ok: true, data: toDetailView(result.data, masters.data) }
}

/** 紐づけ画面: 顧客IDの確認。成功なら表示名を返す（LinkHandler.verify） */
export async function verifyCustomerId(id: string): Promise<ApiResult<string>> {
  // ID が無いのは入力ミスなので、エラー通知は紐づけ画面の表示に任せる
  const result = await callApi(() => getCustomer(id.trim()), { notify: false })
  if (!result.ok) return result
  return { ok: true, data: result.data.name }
}

/** 紐づけ画面: 読み取った値を顧客に紐づける（LinkHandler.save） */
export async function linkCustomerTags(id: string, items: ScanItem[]): Promise<ApiResult<void>> {
  return callApi(() => postCustomerTags(id.trim(), { tags: items.map((i) => ({ type: i.mode, value: i.value })) }))
}

// ---- 変換（通信用の型 ⇔ 画面用の型） ----

/** 'YYYY-MM-DD' / 'YYYY/MM/DD' → 'YYYY-MM-DD'、未入力は undefined */
function toApiDate(text: string): string | undefined {
  return text ? text.replaceAll('/', '-') : undefined
}

/** 'YYYY-MM-DD' → 'YYYY/MM/DD'、未設定は '-' */
function toViewDate(date: string | undefined): string {
  return date ? date.replaceAll('-', '/') : NONE
}

const nameOf = (list: CodeNameDto[], code: string | undefined) =>
  list.find((x) => x.code === code)?.name ?? NONE

const toOptions = (list: CodeNameDto[]) => list.map((x) => ({ title: x.name, value: x.code }))

function toOptionsView(m: CustomerMastersResponse): CustomerOptionsView {
  return { areas: toOptions(m.areas), staffs: toOptions(m.staffs), statuses: toOptions(m.statuses) }
}

function toListItemView(dto: CustomerDto): CustomerListItemView {
  return {
    id: dto.id,
    name: dto.name,
    kana: dto.kana,
    area: dto.area,
    phone: dto.phone ?? NONE,
    lastVisit: toViewDate(dto.lastVisitDate),
  }
}

function toDetailView(dto: CustomerDto, m: CustomerMastersResponse): CustomerDetailView {
  return {
    id: dto.id,
    name: dto.name,
    kana: dto.kana,
    area: dto.area,
    address: dto.address ?? NONE,
    phone: dto.phone ?? NONE,
    lastVisit: toViewDate(dto.lastVisitDate),
    nextVisit: toViewDate(dto.nextVisitDate),
    statusLabel: nameOf(m.statuses, dto.status),
    staffName: nameOf(m.staffs, dto.staffCode),
    memoText: dto.memo || NONE,
    notifyLabel: dto.notify ? 'する' : 'しない',
    statusCode: dto.status || null,
    nextVisitDateRaw: dto.nextVisitDate ?? '',
    memo: dto.memo ?? '',
    notify: dto.notify,
  }
}
