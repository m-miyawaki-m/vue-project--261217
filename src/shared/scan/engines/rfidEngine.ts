/**
 * RFID の読み取りエンジン（方針書 12.6）。
 *
 * @packageDocumentation
 */
import { getDevice } from '../devices/getDevice'
import type { ScanDevice } from '../devices/types'
import type { ScanEngine } from './types'

/**
 * EPC（16 進の文字列）の表記を揃える。
 *
 * SDK によって空白の区切りや大文字・小文字が違い、そのままだと同じタグが別の値になる。
 * 空白をすべて除き、大文字にする（`e200 3411 b802` → `E2003411B802`）。桁数や 16 進かどうかは確かめない。
 *
 * @param epc - デバイスが返した EPC
 * @returns 空白なし・大文字の EPC
 */
export function normalizeEpc(epc: string): string {
  return epc.replace(/\s+/g, '').toUpperCase()
}

/** 連続読み取り中のデバイス（止めるときに使う） */
let active: ScanDevice | null = null

/**
 * RFID の読み取りエンジン。押して開始／停止の連続読み取り。
 *
 * `start()` から `stop()` までの間に読んだタグを、{@link normalizeEpc} で表記を揃えたうえで、同じタグは 1 回だけ通知する
 * （RFID は同じタグを何度も拾うため）。次に `start()` すると重複の記録はリセットされる。
 */
export const rfidEngine: ScanEngine = {
  async start(onItem, options) {
    const device = await getDevice('rfid')
    const seen = new Set<string>()
    active = device
    await device.start?.(
      'rfid',
      (item) => {
        const value = normalizeEpc(item.value)
        if (seen.has(value)) return
        seen.add(value)
        onItem({ ...item, value })
      },
      options,
    )
  },
  async stop() {
    await active?.stop?.()
    active = null
  },
}
