import type { RfidPower, ScanItem, ScanMode } from '../types'

export type DeviceKind = 'camera' | 'external' | 'mock'

/** 読み取りデバイス（端末カメラ／外部機器／仮実装）。方針書 12.8 */
export interface ScanDevice {
  kind: DeviceKind
  /** このデバイスで読めるモード（例: カメラは RFID を読めない） */
  supports(mode: ScanMode): boolean
  /** 今使えるか（外部機器が繋がっているか、カメラの権限があるか） */
  isAvailable(): Promise<boolean>
  /** 読み取り画面を開いたとき／離れるときに呼ぶ（外部機器の接続・切断。カメラは何もしない） */
  open(): Promise<void>
  close(): Promise<void>
  /** 1 回読む（バーコード／QR／OCR）。読めない・中止は null */
  scan(mode: ScanMode): Promise<ScanItem | null>
  /** 連続で読む（RFID）。読むたびに onItem */
  start?(mode: ScanMode, onItem: (item: ScanItem) => void, options?: { power?: RfidPower }): Promise<void>
  stop?(): Promise<void>
  /** 機器側のトリガーキーで読んだときの通知（外部機器のみ）。戻り値で購読解除 */
  onTrigger?(onItem: (item: ScanItem) => void): () => void
}

export const DEVICE_LABELS: Record<DeviceKind, string> = {
  camera: '端末カメラ',
  external: '外部機器',
  mock: '仮の読み取り',
}
