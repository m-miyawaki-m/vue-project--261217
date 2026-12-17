import { getDevice } from '../devices/getDevice'
import type { ScanDevice } from '../devices/types'
import type { ScanEngine } from './types'

let active: ScanDevice | null = null

/** RFID: 押して開始／停止の連続読み取り。同じタグは 1 回だけ通知する（方針書 12.6） */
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
