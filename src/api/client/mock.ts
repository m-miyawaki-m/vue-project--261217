/**
 * 通信用メソッドの仮実装（モック）で使う共通ヘルパー（方針書 13.3）。
 *
 * 実 API ができるまで、`api/client/` の各メソッドはこのファイルの関数で「通信したふり」をする。
 * 少し待ってから orval の生成物と同じ形 `{ data, status }` で返すので、
 * 画面側のローディング表示（MainLayout のプログレスバー）やエラー表示もそのまま確認できる。
 *
 * @packageDocumentation
 */
import { ApiError } from '@/shared/api/ApiError'

/**
 * モック応答を返すまでの待ち時間（ミリ秒）。
 *
 * @remarks
 * 0 にするとローディング表示が一瞬で消えて確認しにくいので、体感できる程度の値にしてある。
 */
export const MOCK_DELAY_MS = 300

/**
 * 指定したデータを、少し待ってから成功応答（HTTP 200）として返す。
 *
 * 通信用メソッドの仮実装で「サーバーがこのデータを返した」ことを表すために使う。
 * 戻り値の形 `{ data, status }` は orval が生成するクライアントの戻り値と同じなので、
 * 将来 orval に置き換えても呼び出し側（`callApi`・業務 API）は変更不要。
 *
 * @typeParam T - 応答本文（`data`）の型
 * @param data - 応答本文として返すデータ。呼び出し側で `structuredClone` 済みのものを渡す（モックデータを直接書き換えられないように）
 * @param delayMs - 応答までの待ち時間（ミリ秒）
 * @returns `data` と HTTP ステータス `200` を持つオブジェクト
 *
 * @example
 * ```ts
 * export async function getCustomer(id: string) {
 *   return mockResponse<CustomerDto>(structuredClone(found))
 * }
 * ```
 */
export async function mockResponse<T>(data: T, delayMs = MOCK_DELAY_MS): Promise<{ data: T; status: number }> {
  await new Promise((resolve) => setTimeout(resolve, delayMs))
  return { data, status: 200 }
}

/**
 * 少し待ってから {@link ApiError} を投げる（エラー表示の確認用）。
 *
 * 通信エラー時の画面の動き（スナックバー／ダイアログ）を確かめたいときに、
 * 仮実装の中で一時的に `return mockError(500)` のように呼ぶ。
 *
 * @param status - 返す HTTP ステータス。0 は「通信できなかった」を表す
 * @param message - エラーの内部メッセージ（利用者には表示しない。表示文言は `toUserMessage` が決める）
 * @param delayMs - エラーを投げるまでの待ち時間（ミリ秒）
 * @returns 値は返さない（必ず例外になる）
 * @throws {@link shared/api/ApiError!ApiError | ApiError} 常に、指定したステータスの ApiError を投げる
 */
export async function mockError(status: number, message = 'mock error', delayMs = MOCK_DELAY_MS): Promise<never> {
  await new Promise((resolve) => setTimeout(resolve, delayMs))
  throw new ApiError(status, message)
}
