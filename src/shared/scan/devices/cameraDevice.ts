import type { ScanDevice } from './types'

/**
 * 端末カメラ（Capacitor 8 のプラグイン。方針書 12.5）。
 * TODO(Capacitor 化): ML Kit 等のプラグインを呼ぶ実装に差し替える。今は「使えない」を返す空の実装。
 */
export const cameraDevice: ScanDevice = {
  kind: 'camera',
  supports: (mode) => mode !== 'rfid',
  isAvailable: async () => false,
  open: async () => {},
  close: async () => {},
  scan: async () => null,
}
