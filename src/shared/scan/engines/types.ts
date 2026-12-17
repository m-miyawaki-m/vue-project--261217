import type { RfidPower, ScanItem } from '../types'

/** モード別の読み取り処理（方針書 12.4）。デバイスを呼んで、モードごとの後処理だけを行う */
export interface ScanEngine {
  /** 1 回読み取る。読み取れなかった・中止したときは null（バーコード／QR／OCR） */
  scan?(): Promise<ScanItem | null>
  /** 連続読み取りを始める。読み取るたびに onItem を呼ぶ（RFID。同じタグは 1 回だけ通知） */
  start?(onItem: (item: ScanItem) => void, options?: { power?: RfidPower }): Promise<void>
  /** 連続読み取りを止める（RFID） */
  stop?(): Promise<void>
}
