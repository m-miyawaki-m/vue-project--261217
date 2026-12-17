/**
 * バーコードの読み取りエンジン（方針書 12.4）。
 *
 * @packageDocumentation
 */
import { getDevice } from '../devices/getDevice'
import type { ScanEngine } from './types'

/**
 * SDK・プラグインごとに違うバーコード種類名を揃える。
 *
 * 大文字にして空白・アンダースコアを除いたうえで、よく使う名前を統一する
 * （`ean_13` → `EAN-13`、`EAN8` → `EAN-8`、`QR_CODE` → `QR`）。知らない名前はそのまま返す。
 *
 * @param format - デバイスが返した種類名
 * @returns 揃えた種類名。未指定なら undefined
 */
export function normalizeFormat(format?: string): string | undefined {
  if (!format) return undefined
  const f = format.toUpperCase().replace(/[\s_]/g, '')
  if (f === 'EAN13') return 'EAN-13'
  if (f === 'EAN8') return 'EAN-8'
  if (f === 'QRCODE') return 'QR'
  return format
}

/**
 * バーコードの読み取りエンジン。
 *
 * デバイスで 1 回読み取り、値の前後の空白を取り、種類名を {@link normalizeFormat} で揃える。
 */
export const barcodeEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('barcode')
    const item = await device.scan('barcode')
    return item ? { ...item, value: item.value.trim(), format: normalizeFormat(item.format) } : null
  },
}
