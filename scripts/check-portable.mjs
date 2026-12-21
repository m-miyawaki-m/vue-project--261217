/**
 * 持ち出し用の部品・画面が、このプロジェクト独自の仕組みを import していないか確かめる（方針書 2.1）。
 *
 * 対象: src/layouts/・src/components/ui/・PoC の業務（start・home・customer）の pages/・components/・composables/・sampleData.ts・routes.ts・types.ts・condition.ts。
 * 使ってよいのは vue・vue-router・vuetify・同じフォルダの中（相対パス）・`@/layouts/`・`@/components/ui/` だけ。
 * `@/shared/`（通知・通信・読み取り）・`@/router/`・`@/api/`・pinia などを使うと失敗する（他のプロジェクトへ持っていくと動かないため）。
 *
 * 使い方: `npm run check:portable`（docs:check の最後でも動く）
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

/** 調べるフォルダ・ファイル */
const TARGETS = [
  'src/layouts',
  'src/components/ui',
  ...['start', 'home', 'customer'].flatMap((f) =>
    ['pages', 'components', 'composables', 'sampleData.ts', 'routes.ts', 'types.ts', 'condition.ts'].map((d) => `src/features/${f}/${d}`),
  ),
]

/** 使ってよい import 先 */
const ALLOWED = [/^vue$/, /^vue-router$/, /^vuetify(\/|$)/, /^\.\.?\//, /^@\/layouts\//, /^@\/components\/ui\//]

/** フォルダの中の .ts・.vue を全部集める（ないパスは飛ばす） */
function collect(path) {
  let st
  try {
    st = statSync(path)
  } catch {
    return []
  }
  if (st.isFile()) return /\.(ts|vue)$/.test(path) ? [path] : []
  return readdirSync(path).flatMap((name) => collect(join(path, name)))
}

/** 1 ファイルの import 先のうち、使ってはいけないものを返す */
function badImports(file) {
  const src = readFileSync(file, 'utf8')
  const specs = [...src.matchAll(/^\s*import\s[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1])
  return specs.filter((s) => !ALLOWED.some((re) => re.test(s)))
}

const problems = TARGETS.flatMap(collect).flatMap((file) =>
  badImports(file).map((spec) => `${relative('.', file)}: ${spec}`),
)
if (problems.length > 0) {
  console.error('持ち出し用の部品・画面が、このプロジェクト独自の仕組みを import しています（方針書 2.1）:')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log('持ち出し用の部品・画面: プロジェクト独自の import はありません')
