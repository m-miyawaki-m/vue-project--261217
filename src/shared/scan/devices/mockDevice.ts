import type { ScanItem, ScanMode } from '../types'
import type { ScanDevice } from './types'

/** 仮実装（ブラウザ・現段階）。少し待ってサンプル値を返す */
const SCAN_DELAY_MS = 800
const RFID_INTERVAL_MS = 400

const SAMPLES: Record<Exclude<ScanMode, 'rfid'>, ScanItem[]> = {
  barcode: [
    { mode: 'barcode', value: '4901234567894', format: 'EAN-13' },
    { mode: 'barcode', value: '4987654321098', format: 'EAN-13' },
    { mode: 'barcode', value: 'C-000001', format: 'CODE128' },
  ],
  qr: [
    { mode: 'qr', value: 'C-000002', format: 'QR' },
    { mode: 'qr', value: 'https://example.com/item/123', format: 'QR' },
  ],
  ocr: [
    { mode: 'ocr', value: 'ABC-12345' },
    { mode: 'ocr', value: 'C-000004' },
  ],
}

const RFID_TAGS = Array.from({ length: 6 }, (_, i) => `E200 3411 B802 0000 0000 00${String(i + 1).padStart(2, '0')}`)

const counters: Record<string, number> = {}
let timer: ReturnType<typeof setInterval> | null = null

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function nextSample(mode: Exclude<ScanMode, 'rfid'>): ScanItem {
  const list = SAMPLES[mode]
  const i = counters[mode] ?? 0
  counters[mode] = i + 1
  return { ...list[i % list.length]! }
}

export const mockDevice: ScanDevice = {
  kind: 'mock',
  supports: () => true,
  isAvailable: async () => true,
  open: async () => {},
  close: async () => {
    await mockDevice.stop?.()
  },
  async scan(mode) {
    await wait(SCAN_DELAY_MS)
    if (mode === 'rfid') return null
    return nextSample(mode)
  },
  async start(mode, onItem) {
    await mockDevice.stop?.()
    // 同じタグも繰り返し届く（重複のまとめはエンジン側で行う）
    timer = setInterval(() => {
      const value = RFID_TAGS[Math.floor(Math.random() * RFID_TAGS.length)]!
      onItem({ mode, value, format: 'EPC' })
    }, RFID_INTERVAL_MS)
  },
  async stop() {
    if (timer) clearInterval(timer)
    timer = null
  },
}
