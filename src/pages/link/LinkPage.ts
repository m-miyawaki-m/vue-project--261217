import { computed, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import type { FooterItem } from '@/layouts/PageFooter'
import { useConfirm } from '@/composables/useConfirm'
import { useNotify } from '@/composables/useNotify'
import { toUserMessage } from '@/shared/api/ApiError'
import { getLinkHandler } from '@/shared/link/linkHandlers'
import { getEngine } from '@/shared/scan/engines'
import { useScanStore } from '@/shared/scan/scanStore'
import type { ScanItem } from '@/shared/scan/types'
import { scanItemKind } from '@/pages/scan/scanItems'

/** 読み取り画面 → 紐づけ画面 → 呼び出し元 の戻り幅（読み取り画面を開いた画面まで戻る） */
const BACK_TO_CALLER = -2
const NOT_FOUND = 404

/** 紐づけ画面（方針書 12.7）。読み取り画面から引き継いだ値を、業務ごとの ○○ID に紐づけて登録する */
export function useLinkPage() {
  // 1. 依存
  const router = useRouter()
  const store = useScanStore()
  const notify = useNotify()
  const confirm = useConfirm()
  const request = store.linkRequest
  const handler = request ? getLinkHandler(request.kind) : undefined

  // 2. 状態
  const idValue = ref(request?.idValue ?? '')
  const verifiedName = ref('')
  const idError = ref('')
  const verifying = ref(false)
  const readingId = ref(false)
  const saving = ref(false)
  const items = ref<ScanItem[]>([...store.linkItems])
  /** 登録・キャンセルで呼び出し元へ戻るときは、読み取り画面へ引き継がない */
  let finished = false

  // 3. 算出
  const idLabel = handler?.idLabel ?? 'ID'
  const title = handler ? `${idLabel}に紐づけ` : '紐づけ'
  const canSave = computed(() => !!verifiedName.value && items.value.length > 0 && !saving.value)
  const footerItems = computed<FooterItem[]>(() =>
    handler
      ? [
          { kind: 'action', icon: 'mdi-close', label: 'キャンセル', onClick: () => void onCancel() },
          { kind: 'action', icon: 'mdi-barcode-scan', label: '読み取りに戻る', disabled: saving.value, onClick: onBackToScan },
          { kind: 'action', icon: 'mdi-content-save', label: '登録', emphasis: true, loading: saving.value, disabled: !canSave.value, onClick: () => void onSave() },
        ]
      : [{ kind: 'action', icon: 'mdi-close', label: '閉じる', onClick: () => router.go(BACK_TO_CALLER) }],
  )

  // 4. 関数
  async function onVerify() {
    const id = idValue.value.trim()
    verifiedName.value = ''
    idError.value = ''
    if (!handler) return
    if (!id) {
      idError.value = `${idLabel}を入力してください`
      return
    }
    verifying.value = true
    const result = await handler.verify(id)
    verifying.value = false
    if (id !== idValue.value.trim()) return // 確認中に書き換えられた
    if (result.ok) verifiedName.value = result.data
    else idError.value = result.error.status === NOT_FOUND ? `${idLabel}が見つかりません` : toUserMessage(result.error)
  }

  /** ID も読み取れる（画面を移らずにその場で 1 回読む） */
  async function onReadId() {
    readingId.value = true
    try {
      const item = await getEngine('barcode').scan?.()
      if (!item) return notify.info('読み取れませんでした')
      idValue.value = item.value
      await onVerify()
    } catch (e) {
      notify.error(e instanceof Error ? e.message : '読み取りに失敗しました')
    } finally {
      readingId.value = false
    }
  }

  function onRemove(index: number) {
    items.value = items.value.filter((_, i) => i !== index)
  }

  async function onCancel() {
    if (!(await confirm('紐づけを登録せずに戻りますか？', { kind: 'danger', okText: '戻る' }))) return
    finished = true
    router.go(BACK_TO_CALLER)
  }

  function onBackToScan() {
    router.back()
  }

  async function onSave() {
    if (!handler || !canSave.value) return
    saving.value = true
    const result = await handler.save(idValue.value.trim(), items.value)
    saving.value = false
    if (!result.ok) return // エラーの通知は callApi が行う
    notify.success('紐づけました')
    finished = true
    router.go(BACK_TO_CALLER)
  }

  // 5. ライフサイクル
  // ID を書き換えたら確認をやり直す
  watch(idValue, () => {
    verifiedName.value = ''
    idError.value = ''
  })

  onBeforeRouteLeave(() => {
    // 読み取り画面へ戻るときは、削除した結果も含めて一覧を引き継ぐ
    if (!finished && request) store.setLink({ ...request, idValue: idValue.value.trim() || undefined }, items.value)
    else store.setLink(null, [])
    return true
  })

  if (idValue.value) void onVerify()

  // 6. return
  return {
    title, idLabel, hasHandler: !!handler, idValue, verifiedName, idError, verifying, readingId, items,
    footerItems, scanItemKind, onVerify, onReadId, onRemove,
  }
}
