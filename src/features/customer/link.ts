/**
 * 顧客業務の紐づけ処理の登録（PoC。方針書 12.7）。
 *
 * 通信はまだないので、ID の確認は見本データ（sampleData.ts）から探すだけ、登録は成功を返すだけにしている。
 *
 * @packageDocumentation
 */
import { ApiError } from '@/shared/api/ApiError'
import type { ApiResult } from '@/shared/api/callApi'
import { registerLinkHandler } from '@/shared/link/linkHandlers'
import { customers } from './sampleData'

/**
 * 顧客ID を見本データで確認する（PoC）。
 *
 * @param id - 入力・読み取りした顧客ID
 * @returns 見つかれば顧客名、なければ 404 の ApiError
 */
function verifyCustomerId(id: string): Promise<ApiResult<string>> {
  const found = customers.find((c) => c.id === id)
  return Promise.resolve(
    found ? { ok: true, data: found.name } : { ok: false, error: new ApiError(404, `customer ${id} not found`) },
  )
}

/** 紐づけの登録（PoC。保存先はまだないので成功だけ返す） */
function saveCustomerLink(): Promise<ApiResult<void>> {
  return Promise.resolve({ ok: true, data: undefined })
}

/**
 * 紐づけ画面で「顧客ID」に紐づけるときの処理を登録する（kind は `'customer'`）。
 */
export function registerCustomerLink(): void {
  registerLinkHandler('customer', {
    idLabel: '顧客ID',
    verify: verifyCustomerId,
    save: saveCustomerLink,
  })
}
