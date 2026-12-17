/**
 * 業務ごとの紐づけ処理（{@link LinkHandler}）の登録と取り出し（方針書 12.7）。
 *
 * 共通の紐づけ画面（`/link`）は業務を知らない。業務側が起動時にここへ処理を登録し、
 * 紐づけ画面はパラメータの `kind` で処理を取り出して使う。こうすることで `shared` から `features` を import せずに済む。
 *
 * @packageDocumentation
 */
import type { LinkHandler } from './types'

/** 業務ごとの紐づけ処理の登録先（kind → 処理）。業務側は features/<業務>/link.ts で登録する */
const handlers = new Map<string, LinkHandler>()

/**
 * 業務の紐づけ処理を登録する。
 *
 * 業務の登録関数（`features/<業務>/index.ts`）から起動時に 1 回呼ぶ。同じ kind で再登録すると上書きする。
 *
 * @param kind - 業務の種類（紐づけ画面のパラメータ `kind` と同じ値。例 `'customer'`）
 * @param handler - その業務の ID 確認・登録処理
 *
 * @example
 * ```ts
 * registerLinkHandler('customer', customerLinkHandler)
 * ```
 */
export function registerLinkHandler(kind: string, handler: LinkHandler): void {
  handlers.set(kind, handler)
}

/**
 * 紐づけ画面が kind から処理を取り出す。
 *
 * @param kind - 業務の種類
 * @returns 登録済みの処理。未登録なら undefined（紐づけ画面はエラー表示にする）
 */
export function getLinkHandler(kind: string): LinkHandler | undefined {
  return handlers.get(kind)
}
