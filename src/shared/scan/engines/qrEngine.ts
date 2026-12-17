/**
 * QR コードの読み取りエンジン（方針書 12.4）。
 *
 * @packageDocumentation
 */
import { getDevice } from '../devices/getDevice'
import { normalizeFormat } from './barcodeEngine'
import type { ScanEngine } from './types'

/**
 * QR コードの読み取りエンジン。
 *
 * デバイスで 1 回読み取り、種類名を揃える（デバイスが種類を返さなければ `'QR'`）。
 * QR の中身は URL など空白を含みうるので、値はそのまま返す（trim しない）。
 */
export const qrEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('qr')
    const item = await device.scan('qr')
    return item ? { ...item, format: normalizeFormat(item.format) ?? 'QR' } : null
  },
}
