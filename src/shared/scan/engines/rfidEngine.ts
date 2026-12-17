/**
 * RFID の読み取りエンジン（方針書 12.6）。
 *
 * @packageDocumentation
 */
import { getDevice } from '../devices/getDevice'
import type { ScanDevice } from '../devices/types'
import type { ScanEngine } from './types'

/** 連続読み取り中のデバイス（止めるときに使う） */
let active: ScanDevice | null = null

/**
 * RFID の読み取りエンジン。押して開始／停止の連続読み取り。
 *
 * `start()` から `stop()` までの間に読んだタグを、値の前後の空白を取ったうえで、同じタグは 1 回だけ通知する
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
        const value = item.value.trim()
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
