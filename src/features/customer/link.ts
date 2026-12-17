import { registerLinkHandler } from '@/shared/link/linkHandlers'
import { linkCustomerTags, verifyCustomerId } from './api'

/** 紐づけ画面で「顧客ID」に紐づけるときの処理（方針書 12.7） */
export function registerCustomerLink(): void {
  registerLinkHandler('customer', {
    idLabel: '顧客ID',
    verify: verifyCustomerId,
    save: linkCustomerTags,
  })
}
