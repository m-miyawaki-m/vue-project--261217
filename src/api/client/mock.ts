import { ApiError } from '@/shared/api/ApiError'

/**
 * 通信用メソッドの仮実装で使うヘルパー（方針書 13.3）。
 * 少し待ってから orval 生成物と同じ形 `{ data, status }` で返すので、ローディング表示も確認できる。
 */
export const MOCK_DELAY_MS = 300

export async function mockResponse<T>(data: T, delayMs = MOCK_DELAY_MS): Promise<{ data: T; status: number }> {
  await new Promise((resolve) => setTimeout(resolve, delayMs))
  return { data, status: 200 }
}

/** エラーを返す仮実装（エラー表示の確認用） */
export async function mockError(status: number, message = 'mock error', delayMs = MOCK_DELAY_MS): Promise<never> {
  await new Promise((resolve) => setTimeout(resolve, delayMs))
  throw new ApiError(status, message)
}
