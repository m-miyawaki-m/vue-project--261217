/**
 * 顧客業務の登録（業務の入口）。
 *
 * @packageDocumentation
 */
import { registerFeatureReset } from '@/router/featureReset'
import { registerCustomerLink } from './link'
import { useCustomerStore } from './store'

/**
 * 顧客業務の登録（main.ts から features/index.ts 経由で 1 回だけ呼ばれる）。
 *
 * - 別の業務へ移るときに顧客ストアを reset する処理を登録する（方針書 6.4）
 * - 紐づけ画面の「顧客ID」処理を登録する（方針書 12.7）
 */
export function registerCustomerFeature(): void {
  // 別の業務へ移るときに顧客ストアを reset する（方針書 6.4）
  registerFeatureReset('customer', () => useCustomerStore().reset())
  // 紐づけ画面の「顧客ID」処理（方針書 12.7）
  registerCustomerLink()
}
