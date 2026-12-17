import { getDevice } from '../devices/getDevice'
import type { ScanEngine } from './types'

/** OCR の結果の空白・改行を整理する */
export function normalizeOcrText(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim()
}

export const ocrEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('ocr')
    const item = await device.scan('ocr')
    if (!item) return null
    const value = normalizeOcrText(item.value)
    return value ? { ...item, value } : null
  },
}
