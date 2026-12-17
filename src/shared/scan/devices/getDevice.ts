import type { ScanMode } from '../types'
import { cameraDevice } from './cameraDevice'
import { deviceConfig } from './deviceConfig'
import { externalDevice } from './externalDevice'
import { mockDevice } from './mockDevice'
import type { DeviceKind, ScanDevice } from './types'

const devices: Record<DeviceKind, ScanDevice> = {
  camera: cameraDevice,
  external: externalDevice,
  mock: mockDevice,
}

/** 読み取り機器が使えないとき */
export class ScanDeviceUnavailableError extends Error {
  constructor(mode: ScanMode) {
    super(`読み取り機器が使えません（${mode}）`)
    this.name = 'ScanDeviceUnavailableError'
  }
}

/**
 * 実機を使うか。現段階は常に仮実装（mock）。
 * TODO(Capacitor 化): `Capacitor.isNativePlatform() && import.meta.env.VITE_SCAN_DEVICE !== 'mock'` にする。
 */
function useRealDevices(): boolean {
  return import.meta.env.VITE_SCAN_DEVICE === 'real'
}

/** モードに使うデバイスを選ぶ（deviceConfig を上から見て、対応していて使えるもの） */
export async function getDevice(mode: ScanMode): Promise<ScanDevice> {
  if (!useRealDevices()) return mockDevice
  for (const kind of deviceConfig[mode]) {
    const device = devices[kind]
    if (device.supports(mode) && (await device.isAvailable())) return device
  }
  throw new ScanDeviceUnavailableError(mode)
}
