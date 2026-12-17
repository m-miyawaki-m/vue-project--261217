/**
 * 外部機器の読み取りデバイス（方針書 12.8）。
 *
 * @packageDocumentation
 */
import type { PluginListenerHandle } from '@capacitor/core'
import type { ScanItem, ScanMode } from '../types'
import { ExternalReader, type ExternalReadResult } from './externalReader'
import type { ScanDevice } from './types'

/** RFID の連続読み取りの購読（止めるときに解除する） */
let inventoryHandle: PluginListenerHandle | null = null

/**
 * プラグインの読み取り結果を ScanItem に変換する（SDK の値 → ScanItem の変換はここだけ）。
 *
 * @param r - プラグインが返した 1 件
 * @returns 読み取り 1 件（`symbology` は `format` に入れる）
 */
function toScanItem(r: ExternalReadResult): ScanItem {
  return r.symbology ? { mode: r.type, value: r.value, format: r.symbology } : { mode: r.type, value: r.value }
}

/**
 * 外部機器（メーカー SDK .aar を自作 Capacitor プラグイン ExternalReader で包む。方針書 12.8）。
 *
 * - 使えるかは Android 側の `isAvailable()` で決まる。SDK 未配置の今は常に「使えない」なので、`getDevice()` は次の候補へ進む。
 * - 1 回読み取りは `scan()`、RFID は `startInventory()`＋`read` イベント、トリガーキーも `read` イベントで届く。
 *   トリガーキーの購読（`onTrigger`）は RFID 以外の結果だけ、連続読み取り（`start`）は RFID の結果だけを受け取る。
 * - 対応するモードは SDK 次第なので、今はすべてのモードを「対応」としている（機種が決まったら絞る）。
 */
export const externalDevice: ScanDevice = {
  kind: 'external',
  supports: () => true,
  isAvailable: async () => {
    try {
      return (await ExternalReader.isAvailable()).available
    } catch {
      // プラグインが登録されていない・呼び出しに失敗したときは「使えない」として次の候補へ
      return false
    }
  },
  open: () => ExternalReader.open(),
  close: async () => {
    await externalDevice.stop?.()
    await ExternalReader.close()
  },
  async scan(mode: ScanMode) {
    const { result } = await ExternalReader.scan({ type: mode })
    return result ? toScanItem(result) : null
  },
  async start(mode, onItem, options) {
    await externalDevice.stop?.()
    inventoryHandle = await ExternalReader.addListener('read', (r) => {
      if (r.type === mode) onItem(toScanItem(r))
    })
    await ExternalReader.startInventory({ power: options?.power })
  },
  async stop() {
    if (!inventoryHandle) return
    await inventoryHandle.remove()
    inventoryHandle = null
    await ExternalReader.stopInventory()
  },
  onTrigger(onItem) {
    const handle = ExternalReader.addListener('read', (r) => {
      if (r.type !== 'rfid') onItem(toScanItem(r))
    })
    return () => void handle.then((h) => h.remove())
  },
}
