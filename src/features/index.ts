/**
 * 業務の登録をまとめる入口。
 *
 * @packageDocumentation
 */
import { registerCustomerFeature } from './customer'

/**
 * 業務ごとの登録をまとめて呼ぶ（main.ts から 1 回だけ）。業務を追加したらここに 1 行足す。
 *
 * 各業務の登録関数は、別機能へ移るときのストアのクリア（{@link router/featureReset!registerFeatureReset | registerFeatureReset}）や、
 * 紐づけ処理（{@link shared/link/linkHandlers!registerLinkHandler | registerLinkHandler}）を登録する。
 */
export function registerFeatures(): void {
  registerCustomerFeature()
}
