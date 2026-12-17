import { getDevice } from '../devices/getDevice'
import type { ScanEngine } from './types'

/** SDK・プラグインごとに違うバーコード種類名を揃える */
export function normalizeFormat(format?: string): string | undefined {
  if (!format) return undefined
  const f = format.toUpperCase().replace(/[\s_]/g, '')
  if (f === 'EAN13') return 'EAN-13'
  if (f === 'EAN8') return 'EAN-8'
  if (f === 'QRCODE') return 'QR'
  return format
}

export const barcodeEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('barcode')
    const item = await device.scan('barcode')
    return item ? { ...item, value: item.value.trim(), format: normalizeFormat(item.format) } : null
  },
}
