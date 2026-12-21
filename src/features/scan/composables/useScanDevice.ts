/**
 * 読み取り画面のデバイス接続（方針書 12.8）。
 *
 * @packageDocumentation
 */
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { getDevice } from '@/shared/scan/devices/getDevice'
import { DEVICE_LABELS, type ScanDevice } from '@/shared/scan/devices/types'
import type { ScanItem, ScanMode } from '@/shared/scan/types'

/**
 * 読み取り画面で使うデバイスの接続・切断と、使っているデバイス名の表示（方針書 12.8）。
 *
 * モードが変わるたびに `getDevice()` で使うデバイスを選び直し、前と違えば前のデバイスを閉じてから新しいものを開く。
 * 機器側のトリガーキーは、この画面を表示している間だけ onTrigger に流す（RFID モードではトリガーキーを使わない）。
 * 画面を離れるとき（アンマウント）にデバイスを閉じ、トリガーキーの購読も解除する。
 *
 * @param mode - 今の読み取りモード（変わるとデバイスを選び直す）
 * @param onTrigger - 機器のトリガーキーで読み取ったときの処理（一覧に足すなど）
 * @returns 表示に使う値。
 * - `deviceLabel` … 使っているデバイスの表示（例「端末カメラで読み取り」）
 * - `deviceError` … 使えるデバイスがないときのエラーメッセージ（なければ空文字。あると読み取りボタンを押せなくする）
 */
export function useScanDevice(mode: Ref<ScanMode>, onTrigger: (item: ScanItem) => void) {
  /** 使っているデバイスの表示 */
  const deviceLabel = ref('')
  /** デバイスを選べなかったときのメッセージ */
  const deviceError = ref('')
  /** 開いているデバイス */
  let current: ScanDevice | null = null
  /** トリガーキーの購読解除 */
  let unsubscribe: (() => void) | null = null

  /** トリガーキーの購読を解除し、開いているデバイスを閉じる */
  async function release() {
    unsubscribe?.()
    unsubscribe = null
    await current?.close()
    current = null
  }

  /**
   * モードに使うデバイスを選び、必要なら開き直す。
   *
   * @param m - 読み取りモード
   */
  async function select(m: ScanMode) {
    deviceError.value = ''
    try {
      const device = await getDevice(m)
      if (device !== current) {
        await release()
        current = device
        await device.open()
      }
      unsubscribe?.()
      // RFID は「読み取り」の開始／停止で読むので、トリガーキーは 1 回読みのモードだけ
      unsubscribe = m === 'rfid' ? null : (device.onTrigger?.(onTrigger) ?? null)
      deviceLabel.value = `${DEVICE_LABELS[device.kind]}で読み取り`
    } catch (e) {
      deviceLabel.value = ''
      deviceError.value = e instanceof Error ? e.message : String(e)
    }
  }

  /** モードが変わったとき（と画面表示直後）: そのモードに使うデバイスを選び直す */
  watch(mode, (m) => void select(m), { immediate: true })
  /** 画面を閉じるとき: トリガーキーの購読を解除し、デバイスを閉じる */
  onBeforeUnmount(() => void release())

  return { deviceLabel, deviceError }
}
