import type { Router } from 'vue-router'

/**
 * 別機能（業務）へ移るときのストアのクリア（方針書 6.4）。
 * 業務側は features/<業務>/index.ts で registerFeatureReset() を呼んで登録する。
 */
const resets = new Map<string, () => void>()

export function registerFeatureReset(feature: string, reset: () => void): void {
  resets.set(feature, reset)
}

/** 登録済みの reset を呼ぶ（テストや「ログアウト」相当の全クリア用） */
export function resetFeature(feature: string): void {
  resets.get(feature)?.()
}

export function installFeatureReset(router: Router): void {
  router.beforeEach((to, from) => {
    // 共通画面（読み取り・紐づけ）への移動と、そこからの戻りは業務を離れたと見なさない
    if (to.meta.common || from.meta.common) return
    const prev = from.meta.feature
    if (prev && prev !== to.meta.feature) resetFeature(prev)
  })
}
