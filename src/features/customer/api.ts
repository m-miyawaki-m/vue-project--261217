/**
 * 顧客業務の業務ロジック（方針書 13.5）。
 * 通信用メソッドを callApi で包んで呼び、画面用の型（Input / View）と通信用の型を変換する。
 * 画面の状態やストアは触らない（結果をストアに入れるのは画面ロジック composables/useXxx.ts）。
 *
 * どの関数も例外を投げず {@link ApiResult} を返す。エラーの通知は callApi が済ませているので、
 * 画面は `if (!result.ok) return` だけでよい。
 *
 * @packageDocumentation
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

/** 未設定の値の表示 */
const NONE = '-'

/** マスタはめったに変わらないので 1 回だけ取得して使い回す */
let mastersCache: CustomerMastersResponse | null = null

/**
 * マスタを取得する（2 回目以降はキャッシュを返し、通信しない）。
 *
 * @returns マスタ一式
 */
async function loadMasters(): Promise<ApiResult<CustomerMastersResponse>> {
  if (mastersCache) return { ok: true, data: mastersCache }
  const result = await callApi(() => getCustomerMasters())
  if (result.ok) mastersCache = result.data
  return result
}

/**
 * 検索条件・編集で使うプルダウンの選択肢を取得する。
 *
 * マスタ（地区・担当者・取引状況）を `{ title: 名称, value: コード }` の形に変換して返す。マスタは 1 回だけ取得して使い回す。
 *
 * @returns 選択肢一式
 */
export async function getCustomerOptions(): Promise<ApiResult<CustomerOptionsView>> {
  const result = await loadMasters()
  if (!result.ok) return result
  return { ok: true, data: toOptionsView(result.data) }
}

/**
 * 顧客を検索する（一覧カード用の View の配列を返す）。
 *
 * 入力項目を通信用のパラメータに変換する。空文字・null の項目は条件に含めない（undefined にする）。
 * 日付は `YYYY/MM/DD` で入力されても `YYYY-MM-DD` に揃える。
 *
 * @param cond - 検索画面の入力項目
 * @returns 一覧カード用の View の配列（0 件なら空配列）
 *
 * @example
 * ```ts
 * const result = await searchCustomers(condition.value)
 * if (!result.ok) return
 * store.setListItems(result.data)
 * ```
 */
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

/**
 * 顧客詳細を取得する。
 *
 * 顧客とマスタを並行して取得し、コードを名称に変えた表示用の View にする。
 *
 * @param id - 顧客ID
 * @returns 詳細の View。見つからなければ `ok: false`（status 404。通知は callApi が行う）
 */
export async function getCustomerDetail(id: string): Promise<ApiResult<CustomerDetailView>> {
  const [masters, result] = await Promise.all([loadMasters(), callApi(() => getCustomer(id))])
  if (!masters.ok) return masters
  if (!result.ok) return result
  return { ok: true, data: toDetailView(result.data, masters.data) }
}

/**
 * 顧客詳細の編集内容を保存し、更新後の View を返す。
 *
 * 入力項目を更新用の本文に変換する（未選択の取引状況は空文字、未入力の次回訪問日は送らない）。
 *
 * @param id - 顧客ID
 * @param input - 編集モードの入力項目
 * @returns 更新後の詳細の View
 */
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

/**
 * 紐づけ画面: 顧客IDの確認。成功なら表示名を返す（LinkHandler.verify）。
 *
 * 見つからないのは入力ミスなので、callApi のエラー通知は止め、紐づけ画面が入力欄の下にエラーを出す。
 *
 * @param id - 確認する顧客ID（前後の空白は取る）
 * @returns 顧客の氏名
 */
export async function verifyCustomerId(id: string): Promise<ApiResult<string>> {
  // ID が無いのは入力ミスなので、エラー通知は紐づけ画面の表示に任せる
  const result = await callApi(() => getCustomer(id.trim()), { notify: false })
  if (!result.ok) return result
  return { ok: true, data: result.data.name }
}

/**
 * 紐づけ画面: 読み取った値を顧客に紐づける（LinkHandler.save）。
 *
 * 読み取り結果を `{ type: モード, value: 値 }` のタグに変換して送る。
 *
 * @param id - 顧客ID（前後の空白は取る）
 * @param items - 紐づける読み取り結果
 * @returns 成功なら `ok: true`
 */
export async function linkCustomerTags(id: string, items: ScanItem[]): Promise<ApiResult<void>> {
  return callApi(() => postCustomerTags(id.trim(), { tags: items.map((i) => ({ type: i.mode, value: i.value })) }))
}

// ---- 変換（通信用の型 ⇔ 画面用の型） ----

/**
 * 入力の日付を通信用にする。'YYYY-MM-DD' / 'YYYY/MM/DD' → 'YYYY-MM-DD'、未入力は undefined。
 *
 * @param text - 入力された日付
 * @returns 通信用の日付
 */
function toApiDate(text: string): string | undefined {
  return text ? text.replaceAll('/', '-') : undefined
}

/**
 * 通信用の日付を表示用にする。'YYYY-MM-DD' → 'YYYY/MM/DD'、未設定は '-'。
 *
 * @param date - 通信用の日付
 * @returns 表示用の日付
 */
function toViewDate(date: string | undefined): string {
  return date ? date.replaceAll('-', '/') : NONE
}

/** コードからマスタの名称を引く（なければ '-'） */
const nameOf = (list: CodeNameDto[], code: string | undefined) =>
  list.find((x) => x.code === code)?.name ?? NONE

/** マスタを選択肢の形にする */
const toOptions = (list: CodeNameDto[]) => list.map((x) => ({ title: x.name, value: x.code }))

/** マスタ一式 → 選択肢の View */
function toOptionsView(m: CustomerMastersResponse): CustomerOptionsView {
  return { areas: toOptions(m.areas), staffs: toOptions(m.staffs), statuses: toOptions(m.statuses) }
}

/** 顧客 → 一覧カード 1 件の View */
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

/** 顧客＋マスタ → 詳細の View（コードを名称にし、未設定を '-' にする） */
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
