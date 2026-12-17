import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { getDevice } from '@/shared/scan/devices/getDevice'
import { DEVICE_LABELS, type ScanDevice } from '@/shared/scan/devices/types'
import type { ScanItem, ScanMode } from '@/shared/scan/types'

/**
 * 読み取り画面で使うデバイスの接続・切断と、使っているデバイス名の表示（方針書 12.8）。
 * 機器側のトリガーキーは、この画面を表示している間だけ onTrigger に流す。
 */
export function useScanDevice(mode: Ref<ScanMode>, onTrigger: (item: ScanItem) => void) {
  const deviceLabel = ref('')
  const deviceError = ref('')
  let current: ScanDevice | null = null
  let unsubscribe: (() => void) | null = null

  async function release() {
    unsubscribe?.()
    unsubscribe = null
    await current?.close()
    current = null
  }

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

  watch(mode, (m) => void select(m), { immediate: true })
  onBeforeUnmount(() => void release())

  return { deviceLabel, deviceError }
}
