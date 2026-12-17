import type { ApiResult } from '@/shared/api/callApi'
import type { ScanItem } from '@/shared/scan/types'

/** 紐づけ画面へのパラメータ（方針書 12.7） */
export interface LinkRequest {
  /** 業務の種類。linkHandlers に登録したキー（例: 'customer'） */
  kind: string
  /** ○○ID が分かっていれば最初から入れておく */
  idValue?: string
}

/** 業務ごとに 1 つ登録する紐づけ処理 */
export interface LinkHandler {
  /** 画面に出す ID の名前（例: '顧客ID'）→ タイトル「顧客IDに紐づけ」 */
  idLabel: string
  /** ID の確認。成功なら表示名（例: '山田 太郎'） */
  verify(id: string): Promise<ApiResult<string>>
  /** 紐づけの登録（業務 API 経由） */
  save(id: string, items: ScanItem[]): Promise<ApiResult<void>>
}
