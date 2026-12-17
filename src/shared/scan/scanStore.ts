import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { LinkRequest } from '@/shared/link/types'
import type { ScanItem, ScanResult } from './types'

/**
 * 読み取り画面・紐づけ画面と呼び出し元の間の受け渡し（方針書 12.2、12.7）。データ置き場のみ。
 */
export const useScanStore = defineStore('scan', () => {
  /** 呼び出し元へ返す結果（受け取ったら消す） */
  const result = ref<ScanResult | null>(null)
  /** 読み取り画面 → 紐づけ画面へ引き継ぐ値（「読み取りに戻る」でも引き継ぐ） */
  const linkItems = ref<ScanItem[]>([])
  const linkRequest = ref<LinkRequest | null>(null)

  function setResult(value: ScanResult | null) {
    result.value = value
  }
  function setLink(request: LinkRequest | null, items: ScanItem[]) {
    linkRequest.value = request
    linkItems.value = items
  }

  function reset() {
    result.value = null
    linkItems.value = []
    linkRequest.value = null
  }

  return { result, linkItems, linkRequest, setResult, setLink, reset }
})
