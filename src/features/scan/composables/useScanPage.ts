/**
 * 読み取り画面（`/scan`）の画面ロジック（方針書 12.3、12.6）。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import type { FooterItem } from '@/layouts/MainLayout/types'
import { useNotify } from '@/shared/notify/useNotify'
import { getEngine } from '@/shared/scan/engines'
import { useScanStore } from '@/shared/scan/scanStore'
import { parseScanQuery } from '@/shared/scan/useScan'
import { SCAN_MODE_LABELS, type RfidPower, type ScanItem, type ScanMode } from '@/shared/scan/types'
import { addScanItem, scanButtonOf, scanItemKind } from '@/shared/scan/scanItems'
import { useScanDevice } from './useScanDevice'

/** RFID の出力の表示名 */
const POWER_LABELS: Record<RfidPower, string> = { high: '強', middle: '中', low: '弱' }

/**
 * 読み取り画面のロジック。呼び出し元がクエリで渡した ScanRequest に従って動く。
 *
 * - フッターの「読み取り」で 1 回読み、結果を一覧に足す（1 件モードなら置き換え）。RFID は開始／停止の連続読み取り。
 * - OCR の結果は行を押すと手直しできる（空にした行は消える）。
 * - 「確定」で結果をストアに置いて呼び出し元へ戻る。`link` 指定時は「紐づけへ」で紐づけ画面へ進む。
 * - 画面を離れるときは RFID の読み取りを必ず止める。
 *
 * @returns 表示に使う値と操作。
 * - `title` … ヘッダーのタイトル
 * - `mode` / `modeOptions` / `showModeToggle` … 今のモード、モード切替の選択肢、切替を出すか（モードが 2 つ以上）
 * - `items` … 読み取り結果の一覧
 * - `busy` … 読み取り中（1 回読み・RFID 連続読み取り）か
 * - `countText` … 一覧の見出し（「読み取り結果 n 件」／「読み取り中… n 件」）
 * - `deviceLabel` / `deviceError` … 使っているデバイスの表示、使えないときのメッセージ
 * - `rfidRunning` … RFID の連続読み取り中か
 * - `editingIndex` … OCR の手直し中の行の位置（なければ null）
 * - `footerItems` … フッター項目（キャンセル／読み取り／確定または紐づけへ／RFID の出力設定）
 * - `scanItemKind(item)` … 一覧の 2 行目に出す種類
 * - `onRemove(index)` … 行を消す
 * - `onRowClick(index)` … 行を押したとき（OCR の行なら手直しの開始・終了）
 * - `onEditDone()` … 手直しの完了（前後の空白を取り、空の行を消す）
 */
export function useScanPage() {
  // 1. 依存
  const route = useRoute()
  const router = useRouter()
  const store = useScanStore()
  const notify = useNotify()
  const request = parseScanQuery(route.query)

  // 2. 状態
  /** 今の読み取りモード（初期値は initialMode、なければ使えるモードの先頭） */
  const mode = ref<ScanMode>(request.initialMode ?? request.modes[0]!)
  /** 読み取り結果の一覧。紐づけ画面から「読み取りに戻る」で戻ったときは、一覧を引き継ぐ（12.7） */
  const items = ref<ScanItem[]>(request.link && store.linkRequest ? [...store.linkItems] : [])
  /** 1 回読み取りの最中か（読み取りボタンをくるくる表示にする） */
  const scanning = ref(false)
  /** RFID の連続読み取り中か */
  const rfidRunning = ref(false)
  /** RFID の出力（呼び出し元が初期値を渡したときだけ「その他」から変えられる） */
  const rfidPower = ref<RfidPower | undefined>(request.rfidPower)
  /** OCR の手直し中の行の位置 */
  const editingIndex = ref<number | null>(null)
  const { deviceLabel, deviceError } = useScanDevice(mode, addItem)

  // 3. 算出
  const title = request.title ?? '読み取り'
  const modeOptions = request.modes.map((m) => ({ title: SCAN_MODE_LABELS[m], value: m }))
  const showModeToggle = request.modes.length > 1
  /** 複数件モードか（呼び出し元が multiple を指定したとき、または RFID のとき） */
  const multiple = computed(() => request.multiple === true || mode.value === 'rfid')
  /** 読み取り中か（1 回読み・連続読み取りのどちらか）。モード切替・削除・確定を押せなくする */
  const busy = computed(() => scanning.value || rfidRunning.value)
  /** 一覧の見出し（RFID の読み取り中は「読み取り中… n 件」と大きく出す） */
  const countText = computed(() =>
    rfidRunning.value ? `読み取り中… ${items.value.length} 件` : `読み取り結果 ${items.value.length} 件`,
  )
  /** フッター項目（モード・読み取り中かどうかで作り直す。buildFooter） */
  const footerItems = computed<FooterItem[]>(() => buildFooter())

  // 4. 関数
  /**
   * 読み取った 1 件を一覧に足す（デバイスのトリガーキーからも呼ばれる）。
   *
   * @param item - 読み取り結果
   */
  function addItem(item: ScanItem) {
    items.value = addScanItem(items.value, item, multiple.value)
  }

  /**
   * 行を消す。
   *
   * @param index - 消す行の位置
   */
  function onRemove(index: number) {
    editingIndex.value = null
    items.value = items.value.filter((_, i) => i !== index)
  }

  /**
   * OCR の結果だけ、行を押すと手直しできる（もう一度押すと手直しを終える）。読み取り中は何もしない。
   *
   * @param index - 押された行の位置
   */
  function onRowClick(index: number) {
    if (items.value[index]?.mode !== 'ocr' || busy.value) return
    editingIndex.value = editingIndex.value === index ? null : index
  }

  /** 手直しの完了 */
  function onEditDone() {
    // 手直しで空にした行は消す
    items.value = items.value
      .map((x) => ({ ...x, value: x.value.trim() }))
      .filter((x) => x.value !== '')
    editingIndex.value = null
  }

  /** 「読み取り」ボタン。1 回読む（RFID なら開始／停止を切り替える）。読めなければ知らせる */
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

  /** RFID の連続読み取りを開始／停止する */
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

  /** キャンセル。結果を返さずに戻る */
  function onCancel() {
    router.back()
  }

  /** 確定（または紐づけへ）。結果をストアに置いて戻る、または紐づけ画面へ進む */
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

  /**
   * フッター項目を作る（モード・読み取り中かどうかで変わる）。
   *
   * @returns フッター項目
   */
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
  /**
   * 画面を離れる直前: RFID の読み取り中なら止めてから離れる（12.6）。
   * 紐づけ画面へ進むとき以外は、紐づけの引き継ぎ（ストアの linkRequest / linkItems）を消す。
   */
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
