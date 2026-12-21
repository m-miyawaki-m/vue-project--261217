/**
 * 検索条件（{@link CustomerCondition}）の小さな処理（PoC）。
 *
 * 検索ページ→一覧ページは条件を URL のクエリで渡す（ストアを使わないので、他のプロジェクトへ持っていってもそのまま動く）。
 *
 * @packageDocumentation
 */
import type { LocationQuery } from 'vue-router'
import type { Customer, CustomerCondition } from './types'

/** 検索条件の初期値（すべて未入力） */
export function emptyCondition(): CustomerCondition {
  return { code: '', name: '', kana: '', area: null, activeOnly: false, lastVisitFrom: '', lastVisitTo: '', staff: null }
}

/**
 * 検索条件を URL のクエリにする（入力した項目だけ載せる）。
 *
 * @param c - 検索条件
 * @returns クエリ（取引中のみは '1'）
 */
export function conditionToQuery(c: CustomerCondition): Record<string, string> {
  const entries = Object.entries({ ...c, activeOnly: c.activeOnly ? '1' : '' })
  return Object.fromEntries(entries.filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== ''))
}

/**
 * URL のクエリから検索条件を戻す（ない項目は未入力）。
 *
 * @param q - ルートのクエリ
 * @returns 検索条件
 */
export function conditionFromQuery(q: LocationQuery): CustomerCondition {
  /** クエリの値を 1 つの文字列にする（なければ空文字） */
  const s = (k: string) => (typeof q[k] === 'string' ? q[k] : '')
  return {
    code: s('code'),
    name: s('name'),
    kana: s('kana'),
    area: s('area') || null,
    activeOnly: s('activeOnly') === '1',
    lastVisitFrom: s('lastVisitFrom'),
    lastVisitTo: s('lastVisitTo'),
    staff: s('staff') || null,
  }
}

/**
 * 顧客が検索条件に合うか（PoC の簡易な絞り込み。文字は部分一致、選択は一致、日付は YYYY/MM/DD の文字列で比べる）。
 *
 * @param x - 顧客
 * @param c - 検索条件（未入力の項目は見ない）
 * @returns 合えば true
 */
export function matchesCondition(x: Customer, c: CustomerCondition): boolean {
  const checks = [
    x.id.includes(c.code),
    x.name.includes(c.name),
    x.kana.includes(c.kana),
    !c.area || x.area === c.area,
    !c.staff || x.staff === c.staff,
    !c.activeOnly || x.status === '取引中',
    !c.lastVisitFrom || (x.lastVisit !== '-' && x.lastVisit >= c.lastVisitFrom),
    !c.lastVisitTo || (x.lastVisit !== '-' && x.lastVisit <= c.lastVisitTo),
  ]
  return checks.every(Boolean)
}
