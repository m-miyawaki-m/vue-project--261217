import { getDevice } from '../devices/getDevice'
import { normalizeFormat } from './barcodeEngine'
import type { ScanEngine } from './types'

export const qrEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('qr')
    const item = await device.scan('qr')
    return item ? { ...item, format: normalizeFormat(item.format) ?? 'QR' } : null
  },
}
