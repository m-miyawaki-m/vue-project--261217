/**
 * 通信エラーの共通形（方針書 13 章）。
 * 通信用メソッド（api/client/）はエラー時にこれを throw する。callApi は何が投げられても ApiError.from() で揃える。
 */
export class ApiError extends Error {
  /** HTTP ステータス。0 は通信できなかった（オフライン・タイムアウト等） */
  readonly status: number
  /** サーバーが返したエラーコードなど（任意） */
  readonly code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }

  static from(e: unknown): ApiError {
    if (e instanceof ApiError) return e
    if (e instanceof Error) return new ApiError(0, e.message)
    return new ApiError(0, String(e))
  }

  /** 重いエラー（ダイアログで知らせ、利用者の確認を待つもの） */
  get isSevere(): boolean {
    return this.status === 0 || this.status === 401 || this.status === 403 || this.status >= 500
  }
}

/** ステータス別の利用者向けメッセージ（文言はここで一元管理する） */
export function toUserMessage(error: ApiError): string {
  if (error.status === 0) return '通信できませんでした。電波状況を確認して、もう一度お試しください。'
  if (error.status === 400) return '入力内容に誤りがあります。'
  if (error.status === 401) return 'ログインの有効期限が切れました。もう一度ログインしてください。'
  if (error.status === 403) return 'この操作を行う権限がありません。'
  if (error.status === 404) return '対象のデータが見つかりません。'
  if (error.status === 409) return 'ほかの人が先に更新しました。画面を開き直してください。'
  if (error.status >= 500) return 'サーバーでエラーが発生しました。時間をおいて、もう一度お試しください。'
  return 'エラーが発生しました。'
}
