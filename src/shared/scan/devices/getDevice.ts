/**
 * 読み取りデバイスの選択（方針書 12.8）。
 *
 * @packageDocumentation
 */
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
 * 実機を使うか。現段階は環境変数 `VITE_SCAN_DEVICE=real` のときだけ実機、それ以外は仮実装（mock）。
 * TODO(Capacitor 化): `Capacitor.isNativePlatform() && import.meta.env.VITE_SCAN_DEVICE !== 'mock'` にする。
 */
function useRealDevices(): boolean {
  return import.meta.env.VITE_SCAN_DEVICE === 'real'
}

/**
 * モードに使うデバイスを選ぶ（deviceConfig を上から見て、対応していて使えるもの）。
 *
 * 実機を使わない設定（既定）なら、常に仮実装（mockDevice）を返す。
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
