/**
 * 顧客業務の紐づけ処理の登録（方針書 12.7）。
 *
 * @packageDocumentation
 */
import { registerLinkHandler } from '@/shared/link/linkHandlers'
import { linkCustomerTags, verifyCustomerId } from './api'

/**
 * 紐づけ画面で「顧客ID」に紐づけるときの処理を登録する（kind は `'customer'`）。
 *
 * ID の確認は {@link verifyCustomerId}、登録は {@link linkCustomerTags}（どちらも業務 API）。
 */
export function registerCustomerLink(): void {
  registerLinkHandler('customer', {
    idLabel: '顧客ID',
    verify: verifyCustomerId,
    save: linkCustomerTags,
  })
}
