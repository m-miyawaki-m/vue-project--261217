import type { ScanMode } from '../types'
import { barcodeEngine } from './barcodeEngine'
import { ocrEngine } from './ocrEngine'
import { qrEngine } from './qrEngine'
import { rfidEngine } from './rfidEngine'
import type { ScanEngine } from './types'

const engines: Record<ScanMode, ScanEngine> = {
  barcode: barcodeEngine,
  qr: qrEngine,
  ocr: ocrEngine,
  rfid: rfidEngine,
}

/** モードに対応するエンジン（画面はモード別の分岐を書かずにこれを使う） */
export function getEngine(mode: ScanMode): ScanEngine {
  return engines[mode]
}
