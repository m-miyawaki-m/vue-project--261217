/**
 * 紐づけ画面（`/link`）の画面ロジック（方針書 12.7）。
 *
 * @packageDocumentation
 */
import { computed, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import type { FooterItem } from '@/layouts/MainLayout/types'
import { useConfirm } from '@/shared/notify/useConfirm'
import { useNotify } from '@/shared/notify/useNotify'
import { toUserMessage } from '@/shared/api/ApiError'
import { getLinkHandler } from '@/shared/link/linkHandlers'
import { getEngine } from '@/shared/scan/engines'
import { useScanStore } from '@/shared/scan/scanStore'
import type { ScanItem } from '@/shared/scan/types'
import { scanItemKind } from '@/shared/scan/scanItems'

/** 読み取り画面 → 紐づけ画面 → 呼び出し元 の戻り幅（読み取り画面を開いた画面まで戻る） */
const BACK_TO_CALLER = -2
/** ID の確認で「見つからない」を表す HTTP ステータス */
const NOT_FOUND = 404

/**
 * 紐づけ画面のロジック。読み取り画面から引き継いだ値を、業務ごとの ○○ID に紐づけて登録する。
 *
 * 業務ごとの処理（ID の名前・確認・登録）は、ストアの `linkRequest.kind` で {@link getLinkHandler} から取り出す。
 * 登録できるのは「ID の確認が済み」かつ「紐づける値が 1 件以上」のときだけ。
 *
 * - ID は入力するか、その場でバーコードを読み取る（画面は移らない）。ID を変えると確認はやり直し。
 * - 「登録」成功・「キャンセル」で、読み取り画面を開いた画面まで戻る（2 画面戻る）。
 * - 「読み取りに戻る」では、入力した ID と一覧（削除も反映）を読み取り画面へ引き継ぐ。
 * - 処理が登録されていない kind で開かれたときは、エラー表示と「閉じる」だけを出す。
 *
 * @returns 表示に使う値と操作。
 * - `title` / `idLabel` … タイトル（「顧客IDに紐づけ」など）と ID の名前
 * - `hasHandler` … 業務の処理が見つかったか
 * - `idValue` … 入力中の ID
 * - `verifiedName` … 確認できた ID の表示名（未確認なら空文字）
 * - `idError` … ID の確認エラー（なければ空文字）
 * - `verifying` / `readingId` … ID の確認中・読み取り中か
 * - `items` … 紐づける読み取り結果
 * - `footerItems` … フッター項目（キャンセル／読み取りに戻る／登録）
 * - `scanItemKind(item)` … 一覧の 2 行目に出す種類
 * - `onVerify()` … ID を確認する（入力欄の確定時）
 * - `onReadId()` … ID をバーコードで読み取り、確認まで行う
 * - `onRemove(index)` … 紐づける値から 1 件除く
 */
export function useLinkPage() {
  // 1. 依存
  const router = useRouter()
  const store = useScanStore()
  const notify = useNotify()
  const confirm = useConfirm()
  const request = store.linkRequest
  const handler = request ? getLinkHandler(request.kind) : undefined

  // 2. 状態
  /** 入力中の ID（読み取り画面から引き継いだ ID があれば初期値にする） */
  const idValue = ref(request?.idValue ?? '')
  /** 確認できた ID の表示名（例「山田 太郎」）。未確認・確認失敗なら空文字 */
  const verifiedName = ref('')
  /** ID の確認エラー（入力欄の下に出す）。なければ空文字 */
  const idError = ref('')
  /** ID を確認中か */
  const verifying = ref(false)
  /** ID をバーコードで読み取り中か */
  const readingId = ref(false)
  /** 登録中か */
  const saving = ref(false)
  /** 紐づける読み取り結果（読み取り画面から引き継いだもの。削除できる） */
  const items = ref<ScanItem[]>([...store.linkItems])
  /** 登録・キャンセルで呼び出し元へ戻るときは、読み取り画面へ引き継がない */
  let finished = false

  // 3. 算出
  const idLabel = handler?.idLabel ?? 'ID'
  const title = handler ? `${idLabel}に紐づけ` : '紐づけ'
  /** 登録できるか（ID の確認済み・紐づける値が 1 件以上・登録中でない） */
  const canSave = computed(() => !!verifiedName.value && items.value.length > 0 && !saving.value)
  /** フッター項目（キャンセル／読み取りに戻る／登録）。業務の処理が見つからないときは「閉じる」だけ */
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
  /** ID を確認する。確認中に ID が書き換えられたら結果を捨てる */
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

  /**
   * 紐づける値から 1 件除く。
   *
   * @param index - 除く行の位置
   */
  function onRemove(index: number) {
    items.value = items.value.filter((_, i) => i !== index)
  }

  /** キャンセル。確認のうえ、登録せずに呼び出し元まで戻る */
  async function onCancel() {
    if (!(await confirm('紐づけを登録せずに戻りますか？', { kind: 'danger', okText: '戻る' }))) return
    finished = true
    router.go(BACK_TO_CALLER)
  }

  /** 読み取り画面へ戻る（値の引き継ぎは離脱時に行う） */
  function onBackToScan() {
    router.back()
  }

  /** 登録。成功したら知らせて呼び出し元まで戻る */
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
  /** ID を書き換えたら、確認結果とエラーを消して確認をやり直させる */
  watch(idValue, () => {
    verifiedName.value = ''
    idError.value = ''
  })

  /**
   * 画面を離れる直前: 「読み取りに戻る」なら、入力した ID と一覧（削除も反映）を読み取り画面へ引き継ぐ。
   * 登録・キャンセルで呼び出し元へ戻るときは、引き継ぎを消す。
   */
  onBeforeRouteLeave(() => {
    // 読み取り画面へ戻るときは、削除した結果も含めて一覧を引き継ぐ
    if (!finished && request) store.setLink({ ...request, idValue: idValue.value.trim() || undefined }, items.value)
    else store.setLink(null, [])
    return true
  })

  /** 画面を開いた時点で ID が分かっていれば（引き継ぎ・呼び出し元の指定）、すぐ確認する */
  if (idValue.value) void onVerify()

  // 6. return
  return {
    title, idLabel, hasHandler: !!handler, idValue, verifiedName, idError, verifying, readingId, items,
    footerItems, scanItemKind, onVerify, onReadId, onRemove,
  }
}
