/**
 * 通信エラーの共通形と、利用者向けメッセージへの変換（方針書 13 章）。
 *
 * @packageDocumentation
 */

/**
 * 通信エラーの共通形。
 *
 * 通信用メソッド（`api/client/`）はエラー時にこれを throw する。
 * `callApi()` は何が投げられても {@link ApiError.from} で ApiError に揃えてから、
 * `{ ok: false, error }` として呼び出し側へ返す。
 *
 * @remarks
 * - `status` が 0 のときは「サーバーまで届かなかった」（オフライン・タイムアウト・CORS など）を表す。
 * - 利用者に見せる文言は `message` ではなく {@link toUserMessage} で作る。`message` は調査用の内部メッセージ。
 *
 * @example
 * ```ts
 * if (!found) throw new ApiError(404, `customer ${id} not found`)
 * ```
 */
export class ApiError extends Error {
  /** HTTP ステータス。0 は通信できなかった（オフライン・タイムアウト等） */
  readonly status: number
  /** サーバーが返したエラーコードなど（任意）。画面で個別に分岐したいときに使う */
  readonly code?: string

  /**
   * ApiError を作る。
   *
   * @param status - HTTP ステータス（通信できなかったときは 0）
   * @param message - 調査用の内部メッセージ（利用者には見せない）
   * @param code - サーバーが返したエラーコード（任意）
   */
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }

  /**
   * 何が投げられても ApiError に揃える。
   *
   * - ApiError ならそのまま返す。
   * - それ以外の Error（ネットワーク例外など）は status 0 の ApiError にする。
   * - Error でない値（文字列など）は文字列にして status 0 の ApiError にする。
   *
   * @param e - catch で受け取った値
   * @returns 揃えた ApiError
   */
  static from(e: unknown): ApiError {
    if (e instanceof ApiError) return e
    if (e instanceof Error) return new ApiError(0, e.message)
    return new ApiError(0, String(e))
  }

  /**
   * 重いエラーか（ダイアログで知らせ、利用者の確認を待つもの）。
   *
   * 通信不可（0）・認証切れ（401）・権限なし（403）・サーバーエラー（5xx）が重いエラー。
   * それ以外（400・404・409 など）は軽いエラーとしてスナックバーで知らせる。
   *
   * @returns 重いエラーなら true
   */
  get isSevere(): boolean {
    return this.status === 0 || this.status === 401 || this.status === 403 || this.status >= 500
  }
}

/**
 * ステータス別の利用者向けメッセージを返す（文言はここで一元管理する）。
 *
 * | status | 文言の要旨 |
 * | --- | --- |
 * | 0 | 通信できなかった（電波状況の確認を促す） |
 * | 400 | 入力内容に誤り |
 * | 401 | ログインの有効期限切れ |
 * | 403 | 権限なし |
 * | 404 | データが見つからない |
 * | 409 | 他の人が先に更新した |
 * | 5xx | サーバーエラー |
 * | その他 | 汎用のエラー文言 |
 *
 * @param error - 通信エラー
 * @returns 画面に出す日本語メッセージ
 */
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
