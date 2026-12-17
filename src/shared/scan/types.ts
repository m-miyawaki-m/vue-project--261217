import type { LinkRequest } from '@/shared/link/types'

/** 読み取りモード（方針書 12 章） */
export type ScanMode = 'barcode' | 'qr' | 'ocr' | 'rfid'

export const SCAN_MODE_LABELS: Record<ScanMode, string> = {
  barcode: 'バーコード',
  qr: 'QR',
  ocr: '文字',
  rfid: 'RFID',
}

export type RfidPower = 'high' | 'middle' | 'low'

/** 読み取り画面の呼び出しパラメータ */
export interface ScanRequest {
  /** 使えるモード。1 つならモード切替を出さない */
  modes: ScanMode[]
  /** 省略時は modes[0] */
  initialMode?: ScanMode
  /** true: 読み取るたびに一覧へ追加 / false（既定）: 1 件だけ保持し、読み直すと置き換え。RFID は常に true */
  multiple?: boolean
  /** 結果の受け取り先を識別するキー（例: 'customer-search.code'） */
  target: string
  /** ヘッダーのタイトル（省略時「読み取り」） */
  title?: string
  /** 指定すると「確定」が「紐づけへ」になり、紐づけ画面へ進む（12.7） */
  link?: LinkRequest
  /** RFID の出力の初期値（任意。12.6） */
  rfidPower?: RfidPower
}

/** 読み取り 1 件 */
export interface ScanItem {
  mode: ScanMode
  /** 読み取った文字列（OCR は認識したテキスト） */
  value: string
  /** バーコードの種類（EAN-13、CODE128 など） */
  format?: string
}

/** 呼び出し元へ返す結果 */
export interface ScanResult {
  target: string
  /** multiple: false なら 1 件 */
  items: ScanItem[]
}
