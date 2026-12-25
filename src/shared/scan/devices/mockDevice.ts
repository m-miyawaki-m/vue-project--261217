/**
 * 仮の読み取りデバイス（ブラウザ・現段階で使う。方針書 12.8）。
 *
 * @packageDocumentation
 */
import type { ScanItem, ScanMode } from '../types'
import type { ScanDevice } from './types'

/** 仮実装（ブラウザ・現段階）。少し待ってサンプル値を返す。1 回読み取りの待ち時間（ミリ秒） */
const SCAN_DELAY_MS = 800
/** RFID の連続読み取りで 1 件届く間隔（ミリ秒） */
const RFID_INTERVAL_MS = 400

/** モードごとのサンプル値（読むたびに順番に返す） */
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

/** RFID のサンプルタグ（6 枚。ランダムに届く）。空白で区切った値を返す機器を想定し、空白入りにしている（揃えるのはエンジン側） */
const RFID_TAGS = Array.from({ length: 6 }, (_, i) => `E200 3411 B802 0000 0000 00${String(i + 1).padStart(2, '0')}`)

/** モードごとの次に返すサンプルの番号 */
const counters: Record<string, number> = {}
/** RFID の連続読み取りのタイマー */
let timer: ReturnType<typeof setInterval> | null = null

/** 指定ミリ秒待つ */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * 次のサンプルを返す（最後まで行ったら先頭に戻る）。
 *
 * @param mode - 読み取りモード（RFID 以外）
 * @returns サンプル 1 件（コピー）
 */
function nextSample(mode: Exclude<ScanMode, 'rfid'>): ScanItem {
  const list = SAMPLES[mode]
  const i = counters[mode] ?? 0
  counters[mode] = i + 1
  return { ...list[i % list.length]! }
}

/**
 * 仮の読み取りデバイス。
 *
 * - 1 回読み取り: 少し待ってから、モードごとのサンプル値を順番に返す（RFID なら null）。
 * - 連続読み取り（RFID）: 一定間隔でサンプルタグをランダムに通知する。同じタグも繰り返し届く（重複のまとめはエンジン側）。
 *
 * どのモードにも対応し、常に使える。実機を使わない設定（既定）では `getDevice()` が必ずこれを返す。
 */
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
