import type { LinkHandler } from './types'

/** 業務ごとの紐づけ処理の登録先。業務側は features/<業務>/link.ts で登録する */
const handlers = new Map<string, LinkHandler>()

export function registerLinkHandler(kind: string, handler: LinkHandler): void {
  handlers.set(kind, handler)
}

/** 紐づけ画面が kind から処理を取り出す。未登録なら undefined */
export function getLinkHandler(kind: string): LinkHandler | undefined {
  return handlers.get(kind)
}
