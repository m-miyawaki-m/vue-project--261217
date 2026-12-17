/**
 * 紐づけ画面（`/link`）で使う型（方針書 12.7）。
 *
 * @packageDocumentation
 */
import type { ApiResult } from '@/shared/api/callApi'
import type { ScanItem } from '@/shared/scan/types'

/**
 * 紐づけ画面へのパラメータ。
 *
 * 読み取り画面の「紐づけへ」で、読み取り依頼（`ScanRequest.link`）に入っていた値がそのまま渡る。
 */
export interface LinkRequest {
  /** 業務の種類。linkHandlers に登録したキー（例: 'customer'） */
  kind: string
  /** ○○ID が分かっていれば最初から入れておく（省略時は紐づけ画面で入力・読み取りする） */
  idValue?: string
}

/**
 * 業務ごとに 1 つ登録する紐づけ処理。
 *
 * 紐づけ画面は ID の名前・確認・登録をこのインターフェース越しに呼ぶだけで、業務の中身は知らない。
 * 実装は `features/<業務>/link.ts` に置き、業務 API（`callApi` 経由）を呼ぶ。
 */
export interface LinkHandler {
  /** 画面に出す ID の名前（例: '顧客ID'）→ タイトル「顧客IDに紐づけ」 */
  idLabel: string
  /**
   * ID の確認。入力・読み取りされた ID が存在するかをサーバーに問い合わせる。
   *
   * @param id - 確認する ID
   * @returns 成功なら表示名（例: '山田 太郎'）。見つからなければ `ok: false`
   */
  verify(id: string): Promise<ApiResult<string>>
  /**
   * 紐づけの登録（業務 API 経由）。
   *
   * @param id - 紐づけ先の ID（verify 済み）
   * @param items - 紐づける読み取り結果
   * @returns 成功なら `ok: true`
   */
  save(id: string, items: ScanItem[]): Promise<ApiResult<void>>
}
