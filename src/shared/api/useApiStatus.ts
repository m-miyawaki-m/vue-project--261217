/**
 * 通信中フラグとエラー通知の共有状態（方針書 13.4）。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useNotifyStore } from '@/shared/notify/notifyStore'
import { toUserMessage, type ApiError } from './ApiError'

/**
 * 通信中フラグとエラー通知のストア。
 *
 * `callApi()` が通信の前後で `begin()` / `end()` を呼び、MainLayout が `busy` を見てプログレスバーを出す。
 * 同時に複数の通信が走っても、実行中の数を数えているので最後の 1 つが終わるまで `busy` は true のまま。
 *
 * @remarks
 * 画面から直接 `begin()` / `end()` を呼ばない（通信は必ず `callApi()` 経由）。
 *
 * @returns ストア。メンバーは次のとおり。
 * - `busy` … 通信中なら true（算出値）
 * - `begin()` … 通信の開始を記録する（実行中の数を 1 増やす）
 * - `end()` … 通信の終了を記録する（1 減らす。0 未満にはならない）
 * - `notifyError(error)` … エラーを利用者に知らせる。軽いエラーはスナックバー、重いエラー（`isSevere`）はダイアログ
 */
export const useApiStatus = defineStore('apiStatus', () => {
  /** 実行中の通信の数 */
  const running = ref(0)
  /** 通信中か */
  const busy = computed(() => running.value > 0)

  /** 通信の開始を記録する */
  function begin() {
    running.value++
  }

  /** 通信の終了を記録する（begin より多く呼ばれても 0 で止める） */
  function end() {
    running.value = Math.max(0, running.value - 1)
  }

  /**
   * エラーを利用者に知らせる。軽いエラーはスナックバー、重いエラーはダイアログ。
   *
   * @param error - 通信エラー（文言は toUserMessage で作る）
   */
  function notifyError(error: ApiError) {
    const notify = useNotifyStore()
    const message = toUserMessage(error)
    if (error.isSevere) void notify.alert({ title: 'エラー', message })
    else notify.error(message)
  }

  return { busy, begin, end, notifyError }
})
