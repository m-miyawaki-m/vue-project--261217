import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useNotifyStore } from '@/shared/notify/notifyStore'
import { toUserMessage, type ApiError } from './ApiError'

/**
 * 通信中フラグとエラー通知の共有状態（方針書 13.4）。
 * PageLayout が busy を見てプログレスバーを出す。
 */
export const useApiStatus = defineStore('apiStatus', () => {
  const running = ref(0)
  const busy = computed(() => running.value > 0)

  function begin() {
    running.value++
  }

  function end() {
    running.value = Math.max(0, running.value - 1)
  }

  /** 軽いエラーはスナックバー、重いエラーはダイアログで知らせる */
  function notifyError(error: ApiError) {
    const notify = useNotifyStore()
    const message = toUserMessage(error)
    if (error.isSevere) void notify.alert({ title: 'エラー', message })
    else notify.error(message)
  }

  return { busy, begin, end, notifyError }
})
