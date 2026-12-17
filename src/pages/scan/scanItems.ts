/**
 * 読み取り結果の一覧の操作（読み取り画面・紐づけ画面で使う純粋関数。方針書 12.3、12.6）。
 *
 * どれも引数を書き換えず、新しい値を返す。
 *
 * @packageDocumentation
 */
import { SCAN_MODE_LABELS, type ScanItem, type ScanMode } from '@/shared/scan/types'

/**
 * 読み取り結果を一覧に足す。
 *
 * - 複数件モード: 新しいものを上に置く。同じ値（モードと値が同じ）が既にあれば足さない（1 件にまとめる）。
 * - 1 件モード: 一覧をその 1 件だけにする（読み直すと置き換え）。
 *
 * @param list - 今の一覧
 * @param item - 読み取った 1 件
 * @param multiple - 複数件モードか
 * @returns 新しい一覧（重複で足さなかったときは `list` そのもの）
 */
export function addScanItem(list: ScanItem[], item: ScanItem, multiple: boolean): ScanItem[] {
  if (!multiple) return [item]
  if (list.some((x) => isSameItem(x, item))) return list
  return [item, ...list]
}

/**
 * 同じ読み取り結果か（モードと値が同じ。バーコードの種類は見ない）。
 *
 * @param a - 比べる 1 件
 * @param b - 比べるもう 1 件
 * @returns 同じなら true
 */
export function isSameItem(a: ScanItem, b: ScanItem): boolean {
  return a.mode === b.mode && a.value === b.value
}

/**
 * 一覧の 2 行目に出す種類（バーコード種類名があればそれ、なければモード名）。
 *
 * OCR は「文字（OCR）」、RFID は「RFID」で固定。バーコード・QR は `format`（EAN-13 など）を優先する。
 *
 * @param item - 読み取り結果 1 件
 * @returns 種類の表示名
 */
export function scanItemKind(item: ScanItem): string {
  if (item.mode === 'ocr') return '文字（OCR）'
  if (item.mode === 'rfid') return 'RFID'
  return item.format ?? SCAN_MODE_LABELS[item.mode]
}

/**
 * フッターの「読み取り」ボタンの見た目（RFID は開始／停止を切り替える）。
 *
 * @param mode - 今のモード
 * @param running - RFID の連続読み取り中か
 * @returns アイコンと文言（RFID の読み取り中は「停止」）
 */
export function scanButtonOf(mode: ScanMode, running: boolean): { icon: string; label: string } {
  if (mode !== 'rfid') return { icon: 'mdi-barcode-scan', label: '読み取り' }
  return running ? { icon: 'mdi-stop', label: '停止' } : { icon: 'mdi-play', label: '読み取り' }
}
