/**
 * 外部機器の読み取りデバイス（方針書 12.8）。
 *
 * @packageDocumentation
 */
import type { ScanDevice } from './types'

/**
 * 外部機器（メーカー SDK .aar を自作 Capacitor プラグイン ExternalReader で包む。方針書 12.8）。
 *
 * 対応するモードは SDK 次第なので、今はすべてのモードを「対応」としている（機種が決まったら絞る）。
 * TODO(Capacitor 化): @capacitor/core@8 を入れ、externalReader.ts（registerPlugin）経由で呼ぶ実装に差し替える。
 * 今は「使えない」を返す空の実装。
 */
export const externalDevice: ScanDevice = {
  kind: 'external',
  supports: () => true,
  isAvailable: async () => false,
  open: async () => {},
  close: async () => {},
  scan: async () => null,
}
