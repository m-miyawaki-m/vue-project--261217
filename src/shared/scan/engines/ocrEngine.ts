/**
 * 文字認識（OCR）の読み取りエンジン（方針書 12.4）。
 *
 * @packageDocumentation
 */
import { getDevice } from '../devices/getDevice'
import type { ScanEngine } from './types'

/**
 * OCR の結果の空白・改行を整理する。
 *
 * 改行は空白 1 つに、連続する空白は 1 つにまとめ、前後の空白を取る。
 *
 * @param text - 認識したテキスト
 * @returns 整理したテキスト（空白だけなら空文字）
 */
export function normalizeOcrText(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim()
}

/**
 * 文字認識（OCR）の読み取りエンジン。
 *
 * デバイスで 1 回読み取り、{@link normalizeOcrText} で整理する。整理した結果が空なら「読み取れなかった」（null）にする。
 */
export const ocrEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('ocr')
    const item = await device.scan('ocr')
    if (!item) return null
    const value = normalizeOcrText(item.value)
    return value ? { ...item, value } : null
  },
}
