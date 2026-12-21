/**
 * 読み取り画面の呼び出しと結果の受け取り（方針書 12.2）。
 *
 * 呼び出し元の画面は {@link openScan} で読み取り画面を開き、{@link useScanResult} で結果を受け取る。
 * パラメータは URL のクエリで渡す（{@link toScanQuery} / {@link parseScanQuery}）。
 *
 * @packageDocumentation
 */
import { watch } from 'vue'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { router } from '@/router'
import { useScanStore } from './scanStore'
import type { RfidPower, ScanMode, ScanRequest, ScanResult } from './types'

/** クエリから受け付けるモード（これ以外は捨てる） */
const MODES: readonly ScanMode[] = ['barcode', 'qr', 'ocr', 'rfid']
/** クエリから受け付ける RFID の出力 */
const POWERS: readonly RfidPower[] = ['high', 'middle', 'low']

/**
 * 読み取りパラメータ（{@link ScanRequest}）を URL のクエリにする。
 *
 * 再読み込みしても読み取り画面を復元できるよう、ストアではなくクエリで渡す。
 * 配列の `modes` はカンマ区切り、真偽値の `multiple` は `'1'`、`link` は `linkKind` / `linkId` に分ける。
 * undefined の項目はクエリに出ない。
 *
 * @param req - 読み取りパラメータ
 * @returns vue-router に渡すクエリ
 */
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

/** クエリの値を 1 つの文字列にする（配列なら先頭、null は undefined） */
const str = (v: LocationQuery[string]) => (Array.isArray(v) ? v[0] : v) ?? undefined

/**
 * URL のクエリを読み取りパラメータ（{@link ScanRequest}）に戻す（読み取り画面で使う）。
 *
 * 手入力や古い URL で不正な値が来ても画面が壊れないよう、知らない値は捨てる。
 * - モードが 1 つも正しくなければ `['barcode']` にする。
 * - `initialMode` が `modes` に含まれなければ省略（= modes[0]）。
 * - `target` がなければ空文字（結果は誰にも届かない）。
 *
 * @param query - 現在のルートのクエリ
 * @returns 読み取りパラメータ
 */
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
 * 読み取り画面を開く（画面ロジック useXxx() のイベントハンドラから呼ぶ）。
 *
 * 前回の結果が残っていると誤って受け取ってしまうので、開く前にストアの結果を消す。
 *
 * @param request - 読み取りパラメータ（使えるモード・受け取り先など）
 *
 * @example
 * ```ts
 * openScan({ modes: ['barcode', 'qr', 'ocr'], target: SCAN_TARGET, title: '顧客コードの読み取り' })
 * ```
 */
export function openScan(request: ScanRequest): void {
  useScanStore().setResult(null)
  void router.push({ name: 'scan', query: toScanQuery(request) })
}

/**
 * 読み取り結果を受け取る（呼び出し元の画面ロジック useXxx() の中で呼ぶ）。
 *
 * 画面に戻ったとき、自分宛て（target が一致）の結果があれば 1 回だけ onResult を呼び、ストアから消す。
 * 画面に戻ったときにはコンポーネントが作り直されているので、`immediate` で setup 直後にも確認する。
 *
 * @param target - 受け取り先のキー（{@link openScan} に渡した `target` と同じ値）
 * @param onResult - 結果を受け取ったときの処理（入力欄に値を入れるなど）
 *
 * @example
 * ```ts
 * useScanResult(SCAN_TARGET, (result) => {
 *   condition.value.code = result.items[0]?.value ?? ''
 * })
 * ```
 */
export function useScanResult(target: string, onResult: (result: ScanResult) => void): void {
  const store = useScanStore()
  /** ストアの結果が変わったとき（と setup 直後）: 自分宛ての結果なら、ストアから消してから onResult に渡す */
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
