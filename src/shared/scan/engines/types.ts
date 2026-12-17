/**
 * 読み取りエンジン（モード別の読み取り処理）の型（方針書 12.4）。
 *
 * @packageDocumentation
 */
import type { RfidPower, ScanItem } from '../types'

/**
 * モード別の読み取り処理。
 *
 * エンジンはデバイス（`ScanDevice`。カメラ・外部機器・仮実装）を呼んで、モードごとの後処理だけを行う
 * （バーコード種類名の統一、OCR の空白整理、RFID の重複まとめなど）。どのデバイスを使うかは `getDevice()` が決める。
 *
 * 1 回読み取るモード（バーコード／QR／OCR）は `scan` を、連続読み取りのモード（RFID）は `start` / `stop` を実装する。
 */
export interface ScanEngine {
  /**
   * 1 回読み取る（バーコード／QR／OCR）。
   *
   * @returns 読み取った 1 件。読み取れなかった・中止したときは null
   * @throws {@link shared/scan/devices/getDevice!ScanDeviceUnavailableError | ScanDeviceUnavailableError} 使える機器がないとき
   */
  scan?(): Promise<ScanItem | null>
  /**
   * 連続読み取りを始める（RFID）。読み取るたびに onItem を呼ぶ。同じタグは 1 回だけ通知する。
   *
   * @param onItem - 1 件読み取るたびに呼ばれる
   * @param options - 読み取りの設定（`power`=RFID の出力。省略時は機器の既定）
   * @throws {@link shared/scan/devices/getDevice!ScanDeviceUnavailableError | ScanDeviceUnavailableError} 使える機器がないとき
   */
  start?(onItem: (item: ScanItem) => void, options?: { power?: RfidPower }): Promise<void>
  /** 連続読み取りを止める（RFID）。始めていなければ何もしない */
  stop?(): Promise<void>
}
