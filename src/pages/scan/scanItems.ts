import { SCAN_MODE_LABELS, type ScanItem, type ScanMode } from '@/shared/scan/types'

/**
 * 読み取り結果の一覧の操作（読み取り画面・紐づけ画面で使う純粋関数）。
 * 新しいものを上に置き、同じ値（モードと値が同じ）は 1 件にまとめる（方針書 12.3、12.6）。
 */
export function addScanItem(list: ScanItem[], item: ScanItem, multiple: boolean): ScanItem[] {
  if (!multiple) return [item]
  if (list.some((x) => isSameItem(x, item))) return list
  return [item, ...list]
}

export function isSameItem(a: ScanItem, b: ScanItem): boolean {
  return a.mode === b.mode && a.value === b.value
}

/** 一覧の 2 行目に出す種類（バーコード種類名があればそれ、なければモード名） */
export function scanItemKind(item: ScanItem): string {
  if (item.mode === 'ocr') return '文字（OCR）'
  if (item.mode === 'rfid') return 'RFID'
  return item.format ?? SCAN_MODE_LABELS[item.mode]
}

/** 「読み取り」ボタンの見た目（RFID は開始／停止を切り替える） */
export function scanButtonOf(mode: ScanMode, running: boolean): { icon: string; label: string } {
  if (mode !== 'rfid') return { icon: 'mdi-barcode-scan', label: '読み取り' }
  return running ? { icon: 'mdi-stop', label: '停止' } : { icon: 'mdi-play', label: '読み取り' }
}
