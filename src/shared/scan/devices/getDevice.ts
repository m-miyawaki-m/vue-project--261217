/**
 * 読み取りデバイスの選択（方針書 12.8）。
 *
 * @packageDocumentation
 */
import { Capacitor } from '@capacitor/core'
import type { ScanMode } from '../types'
import { cameraDevice } from './cameraDevice'
import { deviceConfig } from './deviceConfig'
import { externalDevice } from './externalDevice'
import { mockDevice } from './mockDevice'
import type { DeviceKind, ScanDevice } from './types'

/** 種類 → デバイス */
const devices: Record<DeviceKind, ScanDevice> = {
  camera: cameraDevice,
  external: externalDevice,
  mock: mockDevice,
}

/**
 * 読み取り機器が使えないときのエラー。
 *
 * {@link getDevice} が、設定されたどのデバイスも使えなかったときに投げる。読み取り画面はこれを受けて利用者に知らせる。
 */
export class ScanDeviceUnavailableError extends Error {
  /**
   * エラーを作る。メッセージは「読み取り機器が使えません（モード）」。
   *
   * @param mode - 読み取ろうとしたモード（メッセージに入る）
   */
  constructor(mode: ScanMode) {
    super(`読み取り機器が使えません（${mode}）`)
    this.name = 'ScanDeviceUnavailableError'
  }
}

/**
 * 実機（端末カメラ・外部機器）を使うか。
 *
 * - Android アプリ（Capacitor のネイティブ実行）: 実機を使う。ただし `VITE_SCAN_DEVICE=mock` でビルドしたときは仮実装
 * - ブラウザ（`npm run dev` など）: 仮実装。`VITE_SCAN_DEVICE=real` のときだけ実機の選び方を試す（どれも使えずエラーになる）
 *
 * @returns 実機を使うなら true
 */
function useRealDevices(): boolean {
  if (Capacitor.isNativePlatform()) return import.meta.env.VITE_SCAN_DEVICE !== 'mock'
  return import.meta.env.VITE_SCAN_DEVICE === 'real'
}

/**
 * モードに使うデバイスを選ぶ（deviceConfig を上から見て、対応していて使えるもの）。
 *
 * 実機を使わないとき（ブラウザの既定、または `VITE_SCAN_DEVICE=mock`）は、常に仮実装（mockDevice）を返す。
 *
 * @param mode - 読み取りモード
 * @returns 使うデバイス
 * @throws {@link ScanDeviceUnavailableError} 実機モードで、使えるデバイスが 1 つもないとき
 */
export async function getDevice(mode: ScanMode): Promise<ScanDevice> {
  if (!useRealDevices()) return mockDevice
  for (const kind of deviceConfig[mode]) {
    const device = devices[kind]
    if (device.supports(mode) && (await device.isAvailable())) return device
  }
  throw new ScanDeviceUnavailableError(mode)
}
