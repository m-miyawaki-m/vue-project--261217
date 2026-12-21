/**
 * 業務共通の通信ロジック `callApi()` と、その戻り値の型（方針書 13.4）。
 *
 * @packageDocumentation
 */
import { ApiError } from './ApiError'
import { useApiStatus } from './useApiStatus'

/**
 * 通信結果。
 *
 * 成功なら `{ ok: true, data }`、失敗なら `{ ok: false, error }`。
 * 例外ではなく値で返すので、呼び出し側は `if (!result.ok) return` だけでエラー処理を終えられる
 * （エラーの通知は `callApi()` が済ませている）。
 *
 * @typeParam T - 成功時のデータの型
 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }

/** {@link callApi} のオプション */
export interface CallApiOptions {
  /**
   * エラー時に利用者へ通知するか。
   * 呼び出し側で独自のメッセージを出したいとき（例: 404 を「該当なし」として扱う）は false にする。
   *
   * @defaultValue true
   */
  notify?: boolean
}

/**
 * 業務共通の通信ロジック。通信用メソッドの呼び出しを包み、共通の前後処理を行う。
 *
 * 業務 API（`features/<業務>/api.ts`）から通信用メソッド（`api/client/`）を呼ぶときは必ずこれで包む。
 * 次の処理をまとめて引き受けるので、業務 API は「呼んで、変換する」だけに集中できる。
 *
 * 1. 通信中フラグを立てる（MainLayout のプログレスバーが出る）。複数同時でも数を数えるので正しく消える。
 * 2. 通信用メソッドを実行し、応答の `data` だけを取り出す。
 * 3. 例外が出たら {@link ApiError} に揃え、軽いエラーはスナックバー・重いエラーはダイアログで通知する。
 * 4. 成功・失敗どちらでも通信中フラグを下ろす。
 *
 * @remarks
 * 例外は外に出さない（必ず {@link ApiResult} で返す）。そのため呼び出し側に try/catch は不要。
 *
 * @typeParam T - 応答本文（`data`）の型
 * @param request - 通信用メソッドを呼ぶ関数。`{ data }` を持つ値を返す Promise（orval の生成物と同じ形）
 * @param options - オプション（エラー通知の有無）
 * @returns 成功なら `{ ok: true, data }`、失敗なら `{ ok: false, error }`
 *
 * @example
 * ```ts
 * const result = await callApi(() => getCustomers(params))
 * if (!result.ok) return result
 * return { ok: true, data: result.data.items.map(toListItemView) }
 * ```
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
