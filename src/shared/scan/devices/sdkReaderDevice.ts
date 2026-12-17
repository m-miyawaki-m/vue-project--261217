/**
 * メーカー SDK を使う読み取りデバイスの共通の作り方（方針書 12.8）。
 *
 * @packageDocumentation
 */
import type { PluginListenerHandle } from '@capacitor/core'
import type { ScanItem, ScanMode } from '../types'
import { ExternalReader, type ExternalReadResult, type ReaderSource } from './externalReader'
import type { DeviceKind, ScanDevice } from './types'

/**
 * プラグインの読み取り結果を ScanItem に変換する（プラグインの値 → ScanItem の変換はここだけ）。
 *
 * @param r - プラグインが返した 1 件
 * @returns 読み取り 1 件（`symbology` は `format` に入れる）
 */
function toScanItem(r: ExternalReadResult): ScanItem {
  return r.symbology ? { mode: r.type, value: r.value, format: r.symbology } : { mode: r.type, value: r.value }
}

/**
 * 自作プラグイン ExternalReader の 1 つの SDK（`source`）を ScanDevice に合わせたものを作る。
 *
 * `cameraDevice`（source=camera）と `externalDevice`（source=device）はこれで作る。
 *
 * - 使えるかは Android 側のアダプターの `isAvailable()` で決まる。SDK 未配置の今は常に「使えない」なので、
 *   `getDevice()` は次の候補へ進む（どれも使えなければ「読み取り機器が使えません」）。プラグインが無い・失敗したときも「使えない」。
 * - 1 回読み取りは `scan()`、RFID は `startInventory()`＋`read` イベント、トリガーキーも `read` イベントで届く。
 *   `read` は両方の SDK の分が届くので、`source` が自分のものだけを受け取る。さらに連続読み取り（`start`）は RFID の結果だけ、
 *   トリガーキーの購読（`onTrigger`）は RFID 以外の結果だけを受け取る。
 *
 * @param kind - デバイスの種類（画面に出す名前・deviceConfig の指定に使う）
 * @param source - どちらの SDK を使うか
 * @param supports - このデバイスで読めるモードか
 * @returns 読み取りデバイス
 */
export function createSdkReaderDevice(
  kind: DeviceKind,
  source: ReaderSource,
  supports: (mode: ScanMode) => boolean,
): ScanDevice {
  /** RFID の連続読み取りの購読（止めるときに解除する） */
  let inventoryHandle: PluginListenerHandle | null = null

  const device: ScanDevice = {
    kind,
    supports,
    async isAvailable() {
      try {
        return (await ExternalReader.isAvailable({ source })).available
      } catch {
        // プラグインが登録されていない・呼び出しに失敗したときは「使えない」として次の候補へ
        return false
      }
    },
    open: () => ExternalReader.open({ source }),
    async close() {
      await device.stop?.()
      await ExternalReader.close({ source })
    },
    async scan(mode) {
      const { result } = await ExternalReader.scan({ source, type: mode })
      return result ? toScanItem(result) : null
    },
    async start(mode, onItem, options) {
      await device.stop?.()
      inventoryHandle = await ExternalReader.addListener('read', (r) => {
        if (r.source === source && r.type === mode) onItem(toScanItem(r))
      })
      await ExternalReader.startInventory({ source, power: options?.power })
    },
    async stop() {
      if (!inventoryHandle) return
      await inventoryHandle.remove()
      inventoryHandle = null
      await ExternalReader.stopInventory({ source })
    },
    onTrigger(onItem) {
      const handle = ExternalReader.addListener('read', (r) => {
        if (r.source === source && r.type !== 'rfid') onItem(toScanItem(r))
      })
      return () => void handle.then((h) => h.remove())
    },
  }
  return device
}
