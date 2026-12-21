/**
 * 顧客業務の登録（業務の入口）。
 *
 * @packageDocumentation
 */
import { registerCustomerLink } from './link'

/**
 * 顧客業務の登録（main.ts から features/index.ts 経由で 1 回だけ呼ばれる）。
 *
 * - 紐づけ画面の「顧客ID」処理を登録する（方針書 12.7）
 *
 * PoC では顧客ストアを持たないので、別業務へ移るときの reset は登録しない（データ層を分けるときに足す）。
 */
export function registerCustomerFeature(): void {
  registerCustomerLink()
}
