/**
 * ExternalReader プラグインのブラウザ用の実装（方針書 12.8）。
 *
 * @packageDocumentation
 */
import { WebPlugin } from '@capacitor/core'
import type { ExternalReaderPlugin, ExternalReadResult } from './externalReader'

/**
 * ブラウザ用の ExternalReader。メーカー SDK はブラウザから使えないので、カメラ・付属機器とも常に「使えない」を返す。
 *
 * `getDevice()` はブラウザでは仮実装（mockDevice）を使うため、通常はここまで来ない。
 * `VITE_SCAN_DEVICE=real` で実機の選び方を試すときに、SDK のデバイスを飛ばすために使う（結果として「読み取り機器が使えません」になる）。
 */
export class ExternalReaderWeb extends WebPlugin implements ExternalReaderPlugin {
  /**
   * 常に使えない。
   *
   * @returns `{ available: false }`
   */
  async isAvailable(): Promise<{ available: boolean }> {
    return { available: false }
  }

  /** 何もしない */
  async open(): Promise<void> {}

  /** 何もしない */
  async close(): Promise<void> {}

  /**
   * 何も読まない。
   *
   * @returns `{ result: null }`
   */
  async scan(): Promise<{ result: ExternalReadResult | null }> {
    return { result: null }
  }

  /**
   * ブラウザでは使えない。
   *
   * @throws ブラウザでは常に「使えない」エラー（Capacitor の unavailable）
   */
  async startInventory(): Promise<void> {
    throw this.unavailable('メーカー SDK はブラウザでは使えません')
  }

  /** 何もしない */
  async stopInventory(): Promise<void> {}
}
