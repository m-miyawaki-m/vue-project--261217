import type { ScanMode } from '../types'
import type { DeviceKind } from './types'

/** モードごとに使うデバイス（上から順に試し、使えるものを選ぶ）。方針書 12.8、仮の案 */
export const deviceConfig: Record<ScanMode, DeviceKind[]> = {
  barcode: ['external', 'camera'],
  qr: ['external', 'camera'],
  ocr: ['camera'],
  rfid: ['external'],
}
