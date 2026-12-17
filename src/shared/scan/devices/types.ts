/**
 * 読み取りデバイス層の型（方針書 12.8）。
 *
 * @packageDocumentation
 */
import type { RfidPower, ScanItem, ScanMode } from '../types'

/** デバイスの種類。camera=端末カメラ / external=外部機器（メーカー SDK） / mock=仮実装 */
export type DeviceKind = 'camera' | 'external' | 'mock'

/**
 * 読み取りデバイス（端末カメラ／外部機器／仮実装）。方針書 12.8。
 *
 * エンジン（`ScanEngine`）の下の層で、機器ごとの違いを吸収する。エンジンはどの機器かを気にせずこのインターフェースだけを呼ぶ。
 * 新しい機器に対応するときは、このインターフェースを実装したオブジェクトを作り、`getDevice.ts` と `deviceConfig.ts` に登録する。
 */
export interface ScanDevice {
  /** デバイスの種類 */
  kind: DeviceKind
  /**
   * このデバイスで読めるモードか（例: カメラは RFID を読めない）。
   *
   * @param mode - 読み取りモード
   * @returns 読めるなら true
   */
  supports(mode: ScanMode): boolean
  /**
   * 今使えるか（外部機器が繋がっているか、カメラの権限があるか）。
   *
   * @returns 使えるなら true
   */
  isAvailable(): Promise<boolean>
  /** 読み取り画面を開いたときに呼ぶ（外部機器の接続。カメラは何もしない） */
  open(): Promise<void>
  /** 読み取り画面を離れるときに呼ぶ（外部機器の切断・連続読み取りの停止） */
  close(): Promise<void>
  /**
   * 1 回読む（バーコード／QR／OCR）。
   *
   * @param mode - 読み取りモード
   * @returns 読み取った 1 件。読めない・中止は null
   */
  scan(mode: ScanMode): Promise<ScanItem | null>
  /**
   * 連続で読む（RFID）。読むたびに onItem を呼ぶ（同じタグも繰り返し届く。重複のまとめはエンジンが行う）。
   *
   * @param mode - 読み取りモード
   * @param onItem - 1 件読むたびに呼ばれる
   * @param options - 読み取りの設定（`power`=RFID の出力）
   */
  start?(mode: ScanMode, onItem: (item: ScanItem) => void, options?: { power?: RfidPower }): Promise<void>
  /** 連続読み取りを止める（RFID） */
  stop?(): Promise<void>
  /**
   * 機器側のトリガーキーで読んだときの通知を受ける（外部機器のみ）。読み取り画面を表示している間だけ購読する。
   *
   * @param onItem - トリガーキーで 1 件読むたびに呼ばれる
   * @returns 購読を解除する関数
   */
  onTrigger?(onItem: (item: ScanItem) => void): () => void
}

/** デバイスの種類の表示名（読み取り画面に「使用中の機器」として出す） */
export const DEVICE_LABELS: Record<DeviceKind, string> = {
  camera: '端末カメラ',
  external: '外部機器',
  mock: '仮の読み取り',
}
