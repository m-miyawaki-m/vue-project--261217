/**
 * 読み取り（バーコード／QR／OCR／RFID）で使う型と定数（方針書 12 章）。
 *
 * @packageDocumentation
 */
import type { LinkRequest } from '@/shared/link/types'

/**
 * 読み取りモード。
 *
 * - `barcode` … 1 次元バーコード（EAN-13・CODE128 など）
 * - `qr` … QR コード
 * - `ocr` … 文字認識
 * - `rfid` … RFID タグ（押して開始／停止の連続読み取り）
 */
export type ScanMode = 'barcode' | 'qr' | 'ocr' | 'rfid'

/** 読み取りモードの表示名（モード切替のボタンや一覧のラベルに使う） */
export const SCAN_MODE_LABELS: Record<ScanMode, string> = {
  barcode: 'バーコード',
  qr: 'QR',
  ocr: '文字',
  rfid: 'RFID',
}

/** RFID の出力（電波の強さ）。high ほど遠くのタグまで読むが、隣の棚のタグも拾いやすい（方針書 12.6） */
export type RfidPower = 'high' | 'middle' | 'low'

/**
 * 読み取り画面の呼び出しパラメータ。
 *
 * `openScan()` に渡すと URL のクエリになり（再読み込みしても復元できる）、読み取り画面が `parseScanQuery()` で読み戻す。
 */
export interface ScanRequest {
  /** 使えるモード。1 つならモード切替を出さない */
  modes: ScanMode[]
  /** 最初に選んでおくモード。省略時は modes[0] */
  initialMode?: ScanMode
  /**
   * true: 読み取るたびに一覧へ追加 / false（既定）: 1 件だけ保持し、読み直すと置き換え。RFID は常に true
   *
   * @defaultValue false
   */
  multiple?: boolean
  /** 結果の受け取り先を識別するキー（例: 'customer-search.code'）。`useScanResult()` の target と合わせる */
  target: string
  /**
   * ヘッダーのタイトル
   *
   * @defaultValue '読み取り'
   */
  title?: string
  /** 指定すると「確定」が「紐づけへ」になり、紐づけ画面へ進む（12.7） */
  link?: LinkRequest
  /** RFID の出力の初期値（任意。12.6） */
  rfidPower?: RfidPower
}

/** 読み取り 1 件 */
export interface ScanItem {
  /** どのモードで読んだか */
  mode: ScanMode
  /** 読み取った文字列（OCR は認識したテキスト、RFID は空白なし・大文字に揃えた EPC） */
  value: string
  /** バーコードの種類（EAN-13、CODE128、QR、EPC など）。分からなければ省略 */
  format?: string
}

/** 呼び出し元へ返す結果 */
export interface ScanResult {
  /** 受け取り先のキー（`ScanRequest.target` と同じ値） */
  target: string
  /** 読み取った値。multiple: false なら 1 件 */
  items: ScanItem[]
}
