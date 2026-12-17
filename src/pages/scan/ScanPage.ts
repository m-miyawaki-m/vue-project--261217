import { computed, ref } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import type { FooterItem } from '@/layouts/PageFooter'
import { useNotify } from '@/composables/useNotify'
import { getEngine } from '@/shared/scan/engines'
import { useScanStore } from '@/shared/scan/scanStore'
import { parseScanQuery } from '@/shared/scan/useScan'
import { SCAN_MODE_LABELS, type RfidPower, type ScanItem, type ScanMode } from '@/shared/scan/types'
import { addScanItem, scanButtonOf, scanItemKind } from './scanItems'
import { useScanDevice } from './useScanDevice'

const POWER_LABELS: Record<RfidPower, string> = { high: '強', middle: '中', low: '弱' }

/** 読み取り画面（方針書 12.3、12.6）。呼び出し元がクエリで渡した ScanRequest に従って動く */
export function useScanPage() {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()
  const store = useScanStore()
  const notify = useNotify()
  const request = parseScanQuery(route.query)

  // 2. 状態
  const mode = ref<ScanMode>(request.initialMode ?? request.modes[0]!)
  // 紐づけ画面から「読み取りに戻る」で戻ったときは、一覧を引き継ぐ（12.7）
  const items = ref<ScanItem[]>(request.link && store.linkRequest ? [...store.linkItems] : [])
  const scanning = ref(false)
  const rfidRunning = ref(false)
  const rfidPower = ref<RfidPower | undefined>(request.rfidPower)
  /** OCR の手直し中の行の位置 */
  const editingIndex = ref<number | null>(null)
  const { deviceLabel, deviceError } = useScanDevice(mode, addItem)

  // 3. 算出
  const title = request.title ?? '読み取り'
  const modeOptions = request.modes.map((m) => ({ title: SCAN_MODE_LABELS[m], value: m }))
  const showModeToggle = request.modes.length > 1
  const multiple = computed(() => request.multiple === true || mode.value === 'rfid')
  const busy = computed(() => scanning.value || rfidRunning.value)
  const countText = computed(() =>
    rfidRunning.value ? `読み取り中… ${items.value.length} 件` : `読み取り結果 ${items.value.length} 件`,
  )
  const footerItems = computed<FooterItem[]>(() => buildFooter())

  // 4. 関数
  function addItem(item: ScanItem) {
    items.value = addScanItem(items.value, item, multiple.value)
  }

  function onRemove(index: number) {
    editingIndex.value = null
    items.value = items.value.filter((_, i) => i !== index)
  }

  /** OCR の結果だけ、行を押すと手直しできる */
  function onRowClick(index: number) {
    if (items.value[index]?.mode !== 'ocr' || busy.value) return
    editingIndex.value = editingIndex.value === index ? null : index
  }

  function onEditDone() {
    // 手直しで空にした行は消す
    items.value = items.value
      .map((x) => ({ ...x, value: x.value.trim() }))
      .filter((x) => x.value !== '')
    editingIndex.value = null
  }

  async function onScan() {
    if (mode.value === 'rfid') return toggleRfid()
    const engine = getEngine(mode.value)
    if (!engine.scan) return
    scanning.value = true
    try {
      const item = await engine.scan()
      if (item) addItem(item)
      else notify.info('読み取れませんでした')
    } catch (e) {
      notify.error(e instanceof Error ? e.message : '読み取りに失敗しました')
    } finally {
      scanning.value = false
    }
  }

  async function toggleRfid() {
    const engine = getEngine('rfid')
    if (rfidRunning.value) {
      await engine.stop?.()
      rfidRunning.value = false
      return
    }
    editingIndex.value = null
    try {
      rfidRunning.value = true
      await engine.start?.(addItem, { power: rfidPower.value })
    } catch (e) {
      rfidRunning.value = false
      notify.error(e instanceof Error ? e.message : '読み取りを開始できませんでした')
    }
  }

  function onCancel() {
    router.back()
  }

  function onConfirm() {
    if (request.link) {
      // 紐づけ画面で入力した ID があれば（読み取りに戻ったとき）それを引き継ぐ
      store.setLink(store.linkRequest ?? request.link, items.value)
      void router.push({ name: 'link' })
      return
    }
    store.setResult({ target: request.target, items: items.value })
    router.back()
  }

  function buildFooter(): FooterItem[] {
    const button = scanButtonOf(mode.value, rfidRunning.value)
    const list: FooterItem[] = [
      { kind: 'action', icon: 'mdi-close', label: 'キャンセル', onClick: onCancel },
      { kind: 'action', ...button, emphasis: true, loading: scanning.value, disabled: scanning.value || !!deviceError.value, onClick: () => void onScan() },
      request.link
        ? { kind: 'action', icon: 'mdi-link-variant', label: '紐づけへ', disabled: busy.value || items.value.length === 0, onClick: onConfirm }
        : { kind: 'action', icon: 'mdi-check', label: '確定', disabled: busy.value || items.value.length === 0, onClick: onConfirm },
    ]
    // 出力の設定は、呼び出し元が初期値を渡した業務の RFID モードだけ（12.6）
    if (mode.value === 'rfid' && request.rfidPower) {
      list.push({
        kind: 'sheet',
        icon: 'mdi-dots-horizontal',
        label: 'その他',
        title: `出力（現在: ${POWER_LABELS[rfidPower.value ?? 'high']}）`,
        disabled: rfidRunning.value,
        entries: (Object.keys(POWER_LABELS) as RfidPower[]).map((p) => ({
          icon: p === rfidPower.value ? 'mdi-check' : undefined,
          label: `出力 ${POWER_LABELS[p]}`,
          onClick: () => (rfidPower.value = p),
        })),
      })
    }
    return list
  }

  // 5. ライフサイクル
  onBeforeRouteLeave(async (to) => {
    // 読み取り中なら必ず止めてから離れる（12.6）
    if (rfidRunning.value) {
      await getEngine('rfid').stop?.()
      rfidRunning.value = false
    }
    // 紐づけ画面へ進むとき以外は、紐づけの引き継ぎを消す
    if (to.name !== 'link') store.setLink(null, [])
    return true
  })

  // 6. return
  return {
    title, mode, modeOptions, showModeToggle, items, busy, countText, deviceLabel, deviceError,
    rfidRunning, editingIndex, footerItems, scanItemKind, onRemove, onRowClick, onEditDone,
  }
}
