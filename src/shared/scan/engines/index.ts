/**
 * 読み取りモード → エンジンの対応表（方針書 12.4）。
 *
 * @packageDocumentation
 */
import type { ScanMode } from '../types'
import { barcodeEngine } from './barcodeEngine'
import { ocrEngine } from './ocrEngine'
import { qrEngine } from './qrEngine'
import { rfidEngine } from './rfidEngine'
import type { ScanEngine } from './types'

/** モード → エンジン */
const engines: Record<ScanMode, ScanEngine> = {
  barcode: barcodeEngine,
  qr: qrEngine,
  ocr: ocrEngine,
  rfid: rfidEngine,
}

/**
 * モードに対応するエンジンを返す（画面はモード別の分岐を書かずにこれを使う）。
 *
 * @param mode - 読み取りモード
 * @returns そのモードのエンジン
 *
 * @example
 * ```ts
 * const item = await getEngine(mode.value).scan?.()
 * ```
 */
export function getEngine(mode: ScanMode): ScanEngine {
  return engines[mode]
}
