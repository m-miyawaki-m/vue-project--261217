/**
 * フッターのボトムシート（FooterSheet・SheetItem。方針書 4.6）の画面ロジック。型は ../types.ts。
 *
 * @packageDocumentation
 */
import { inject, provide, ref } from 'vue'
import { FOOTER_SHEET_KEY, type FooterSheetProps } from '../types'

/**
 * FooterSheet のロジック。シートの開閉を持ち、中の SheetItem がシートを閉じられるように渡す。
 *
 * @param props - FooterSheet の props（disabled のときは開かない）
 * @returns 表示に使う値と操作。
 * - `open` … ボトムシートを開いているか
 * - `onOpen()` … フッターの項目が押されたとき。disabled でなければシートを開く
 */
export function useFooterSheet(props: FooterSheetProps) {
  // 2. 状態
  /** ボトムシートを開いているか */
  const open = ref(false)

  // 4. 関数
  /** フッターの項目が押されたとき: disabled でなければシートを開く */
  function onOpen() {
    if (!props.disabled) open.value = true
  }

  /** シートを閉じる（中の行が押されたとき SheetItem から呼ばれる） */
  function close() {
    open.value = false
  }

  // 5. ライフサイクル
  /** 部品の作成時: 中の SheetItem がシートを閉じられるように close を渡す */
  provide(FOOTER_SHEET_KEY, { close })

  // 6. return
  return { open, onOpen }
}

/**
 * SheetItem のロジック。行が押されたら、シートを閉じてから click を知らせる（`to` があれば遷移は v-list-item が行う）。
 *
 * @param emitClick - 部品の click を知らせる関数
 * @returns 操作。
 * - `onClick()` … 行が押されたとき。シートを閉じて click を知らせる
 */
export function useSheetItem(emitClick: () => void) {
  // 1. 依存
  /** 外側の FooterSheet（外に置いたときは null で、閉じる処理をしない） */
  const sheet = inject(FOOTER_SHEET_KEY, null)

  // 4. 関数
  /** 行が押されたとき: シートを閉じてから click を知らせる */
  function onClick() {
    sheet?.close()
    emitClick()
  }

  // 6. return
  return { onClick }
}
