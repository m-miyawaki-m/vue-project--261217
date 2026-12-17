/**
 * 読み取り画面・紐づけ画面と呼び出し元の間の受け渡し用ストア（方針書 12.2、12.7）。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { LinkRequest } from '@/shared/link/types'
import type { ScanItem, ScanResult } from './types'

/**
 * 読み取り画面・紐づけ画面と呼び出し元の間の受け渡し。データ置き場のみ（方針書 6.2）。
 *
 * 画面をまたいで値を渡すためだけに使う。読み取り画面は「確定」で `setResult()` し、
 * 呼び出し元は `useScanResult()` で自分宛ての結果を 1 回だけ受け取る（受け取ると消える）。
 *
 * @remarks
 * 画面から直接 `setResult()` を呼ばず、`openScan()`・`useScanResult()`・読み取り画面のロジック経由で使う。
 *
 * @returns ストア。メンバーは次のとおり。
 * - `result` … 呼び出し元へ返す結果（受け取ったら null に戻す）
 * - `linkItems` … 読み取り画面 → 紐づけ画面へ引き継ぐ読み取り結果（「読み取りに戻る」でも引き継ぐ）
 * - `linkRequest` … 紐づけ画面へのパラメータ（業務の種類と ID）
 * - `setResult(value)` … 結果を置く（null で消す）
 * - `setLink(request, items)` … 紐づけへ引き継ぐ値をまとめて置く
 * - `reset()` … すべて初期状態に戻す
 */
export const useScanStore = defineStore('scan', () => {
  /** 呼び出し元へ返す結果（受け取ったら消す） */
  const result = ref<ScanResult | null>(null)
  /** 読み取り画面 → 紐づけ画面へ引き継ぐ値（「読み取りに戻る」でも引き継ぐ） */
  const linkItems = ref<ScanItem[]>([])
  /** 紐づけ画面へのパラメータ */
  const linkRequest = ref<LinkRequest | null>(null)

  /**
   * 呼び出し元へ返す結果を置く。
   *
   * @param value - 結果（null で消す）
   */
  function setResult(value: ScanResult | null) {
    result.value = value
  }
  /**
   * 紐づけ画面へ引き継ぐ値をまとめて置く。
   *
   * @param request - 紐づけのパラメータ（null で消す）
   * @param items - 引き継ぐ読み取り結果
   */
  function setLink(request: LinkRequest | null, items: ScanItem[]) {
    linkRequest.value = request
    linkItems.value = items
  }

  /** すべて初期状態に戻す */
  function reset() {
    result.value = null
    linkItems.value = []
    linkRequest.value = null
  }

  return { result, linkItems, linkRequest, setResult, setLink, reset }
})
