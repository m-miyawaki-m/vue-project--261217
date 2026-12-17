import { registerCustomerFeature } from './customer'

/** 業務ごとの登録をまとめて呼ぶ（main.ts から 1 回だけ）。業務を追加したらここに 1 行足す */
export function registerFeatures(): void {
  registerCustomerFeature()
}
