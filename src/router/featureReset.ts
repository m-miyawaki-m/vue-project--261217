/**
 * 別機能（業務）へ移るときのストアのクリア（方針書 6.4）。
 *
 * 検索条件や結果はストアに残るので、一覧 → 検索に戻っても条件が残る。
 * ただし別の業務へ移ったら前の業務のストアは不要なので、ルートの `meta.feature` が変わったときに reset する。
 * 業務側は `features/<業務>/index.ts` で {@link registerFeatureReset} を呼んで登録する。
 *
 * @packageDocumentation
 */
import type { Router } from 'vue-router'

/** 業務名 → その業務のストアを reset する関数 */
const resets = new Map<string, () => void>()

/**
 * 業務のクリア処理を登録する。
 *
 * @param feature - 業務名（ルートの `meta.feature` と同じ値。例 `'customer'`）
 * @param reset - その業務のストアを初期状態に戻す関数（通常はストアの `reset`）
 *
 * @example
 * ```ts
 * registerFeatureReset('customer', () => useCustomerStore().reset())
 * ```
 */
export function registerFeatureReset(feature: string, reset: () => void): void {
  resets.set(feature, reset)
}

/**
 * 登録済みの reset を呼ぶ（テストや「ログアウト」相当の全クリア用）。未登録の業務なら何もしない。
 *
 * @param feature - 業務名
 */
export function resetFeature(feature: string): void {
  resets.get(feature)?.()
}

/**
 * ルーターに「業務が変わったら前の業務を reset する」処理を組み込む（`router/index.ts` から 1 回だけ呼ぶ）。
 *
 * 遷移のたびに移動元と移動先の `meta.feature` を比べ、違えば移動元の業務を reset する。
 *
 * @remarks
 * 共通画面（`meta.common`。読み取り・紐づけ）への移動と、そこからの戻りは業務を離れたと見なさない。
 * 検索画面 → 読み取り → 検索画面に戻ったときに入力が消えないようにするため。
 *
 * @param router - アプリのルーター
 */
export function installFeatureReset(router: Router): void {
  router.beforeEach((to, from) => {
    // 共通画面（読み取り・紐づけ）への移動と、そこからの戻りは業務を離れたと見なさない
    if (to.meta.common || from.meta.common) return
    const prev = from.meta.feature
    if (prev && prev !== to.meta.feature) resetFeature(prev)
  })
}
