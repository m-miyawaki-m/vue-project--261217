/**
 * `.ts` の TSDoc の抜けを調べるスクリプト（方針書 16 章）。
 *
 * TypeDoc を出力なし（`--emit none`）・抜けの検査あり（`--validation.notDocumented`）で動かし、「ドキュメントがありません」という警告だけを拾う。
 * ただし、型推論で生まれた無名の型（`__type`。composable の戻り値オブジェクトやストアの中身など）の
 * メンバーは、関数側の `@returns` で説明する決まりなので対象から外す。
 * 抜けがあれば一覧を出して終了コード 1 で終わる。
 *
 * 使い方: `node scripts/check-ts-docs.mjs`（通常は `npm run docs:check` から呼ぶ）
 */
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'

// typedoc.json の projectDocuments が docs/reference/ を探すので、まだ `npm run docs` をしていない
// （clone 直後など）ときでも落ちないようにフォルダだけ作っておく（中身がない旨の警告は下で除く）
mkdirSync('docs/reference', { recursive: true })

const result = spawnSync('npx', ['typedoc', '--emit', 'none', '--logLevel', 'Warn', '--validation.notDocumented'], {
  encoding: 'utf8',
  env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
})
// eslint-disable-next-line no-control-regex
const output = `${result.stdout}${result.stderr}`.replace(/\x1b\[[0-9;]*m/g, '')

const lines = output.split('\n')
const missing = lines.filter((l) => l.includes('ドキュメントがありません') && !l.includes('__type'))
const otherWarnings = lines.filter(
  (l) => l.includes('[warning]') && !l.includes('ドキュメントがありません') && !/件のエラーと/.test(l) &&
    !l.includes('components.md'),
)
const errors = lines.filter((l) => l.includes('[error]'))

if (otherWarnings.length > 0) console.warn(otherWarnings.join('\n'))
if (errors.length > 0) console.error(errors.join('\n'))

if (missing.length > 0) {
  console.error(`TSDoc のない宣言が ${missing.length} 件あります:\n${missing.join('\n')}`)
  process.exitCode = 1
} else if (errors.length > 0 || result.status !== 0) {
  process.exitCode = 1
} else {
  console.log('TSDoc の抜けはありません')
}
