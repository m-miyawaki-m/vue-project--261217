/**
 * モードごとに使う読み取りデバイスの優先順（方針書 12.8）。
 *
 * @packageDocumentation
 */
import type { ScanMode } from '../types'
import type { DeviceKind } from './types'

/**
 * モードごとに使うデバイス（上から順に試し、使えるものを選ぶ）。方針書 12.8、仮の案。
 *
 * `getDevice()` がこの順に「そのモードに対応していて、今使えるか」を確かめ、最初に見つかったものを使う。
 * 例えばバーコードは、外部機器が繋がっていれば外部機器、なければ端末カメラ。
 */
export const deviceConfig: Record<ScanMode, DeviceKind[]> = {
  barcode: ['external', 'camera'],
  qr: ['external', 'camera'],
  ocr: ['camera'],
  rfid: ['external'],
}
