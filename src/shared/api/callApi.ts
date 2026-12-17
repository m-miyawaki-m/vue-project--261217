import { ApiError } from './ApiError'
import { useApiStatus } from './useApiStatus'

/** 通信結果。例外ではなく値で返すので、呼び出し側は `if (!result.ok) return` だけで済む */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }

export interface CallApiOptions {
  /** エラー時に通知するか（既定 true） */
  notify?: boolean
}

/**
 * 業務共通の通信ロジック（方針書 13.4）。
 * 業務 API（features/<業務>/api.ts）から通信用メソッドを呼ぶときは必ずこれで包む。
 *
 * @example
 * const result = await callApi(() => getCustomers(params))
 * if (!result.ok) return result
 */
export async function callApi<T>(
  request: () => Promise<{ data: T }>,
  options: CallApiOptions = {},
): Promise<ApiResult<T>> {
  const status = useApiStatus()
  status.begin()
  try {
    const res = await request()
    return { ok: true, data: res.data }
  } catch (e) {
    const error = ApiError.from(e)
    if (options.notify !== false) status.notifyError(error)
    return { ok: false, error }
  } finally {
    status.end()
  }
}
