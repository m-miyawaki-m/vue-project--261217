/**
 * ホーム（メニュー）画面の画面ロジック（方針書 3 章）。
 *
 * メニューの中身はページのテンプレートにべた書きするので、ここはアコーディオンの開閉状態だけを持つ。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'

/**
 * ホーム（メニュー）画面のロジック。アコーディオンの開閉状態を持つ。
 *
 * @returns 表示に使う値。
 * - `openGroups` … 開いているグループ（BaseAccordion の v-model。画面を開くたびに「顧客」だけ開いた状態から始める）
 */
export function useHomePage() {
  // 2. 状態
  /** 開いているグループ（画面を開くたびに「顧客」だけ開いた状態から始める。ストアには残さない） */
  const openGroups = ref<string[]>(['customer'])

  // 6. return
  return { openGroups }
}
