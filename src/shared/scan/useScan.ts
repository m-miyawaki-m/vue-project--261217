import { watch } from 'vue'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { router } from '@/router'
import { useScanStore } from './scanStore'
import type { RfidPower, ScanMode, ScanRequest, ScanResult } from './types'

const MODES: readonly ScanMode[] = ['barcode', 'qr', 'ocr', 'rfid']
const POWERS: readonly RfidPower[] = ['high', 'middle', 'low']

/** ScanRequest → クエリ（再読み込みしても復元できるようにクエリで渡す） */
export function toScanQuery(req: ScanRequest): LocationQueryRaw {
  return {
    modes: req.modes.join(','),
    initialMode: req.initialMode,
    multiple: req.multiple ? '1' : undefined,
    target: req.target,
    title: req.title,
    linkKind: req.link?.kind,
    linkId: req.link?.idValue,
    rfidPower: req.rfidPower,
  }
}

const str = (v: LocationQuery[string]) => (Array.isArray(v) ? v[0] : v) ?? undefined

/** クエリ → ScanRequest（読み取り画面で使う）。不正な値は捨てる */
export function parseScanQuery(query: LocationQuery): ScanRequest {
  const modes = (str(query.modes) ?? '').split(',').filter((m): m is ScanMode => MODES.includes(m as ScanMode))
  const initial = str(query.initialMode) as ScanMode | undefined
  const power = str(query.rfidPower) as RfidPower | undefined
  const linkKind = str(query.linkKind)
  return {
    modes: modes.length ? modes : ['barcode'],
    initialMode: initial && modes.includes(initial) ? initial : undefined,
    multiple: str(query.multiple) === '1',
    target: str(query.target) ?? '',
    title: str(query.title),
    link: linkKind ? { kind: linkKind, idValue: str(query.linkId) } : undefined,
    rfidPower: power && POWERS.includes(power) ? power : undefined,
  }
}

/**
 * 読み取り画面を開く（画面 .ts のイベントハンドラから呼ぶ）。
 * @example
 * openScan({ modes: ['barcode', 'qr'], target: 'customer-search.code', title: '顧客コードの読み取り' })
 */
export function openScan(request: ScanRequest): void {
  useScanStore().setResult(null)
  void router.push({ name: 'scan', query: toScanQuery(request) })
}

/**
 * 読み取り結果を受け取る（呼び出し元の画面 .ts の setup で呼ぶ）。
 * 画面に戻ったとき、自分宛て（target が一致）の結果があれば 1 回だけ onResult を呼び、ストアから消す。
 */
export function useScanResult(target: string, onResult: (result: ScanResult) => void): void {
  const store = useScanStore()
  watch(
    () => store.result,
    (result) => {
      if (!result || result.target !== target) return
      store.setResult(null)
      onResult(result)
    },
    { immediate: true },
  )
}
