/**
 * 画面ロジック・composable・ストアの「中の処理」の仕様書を Markdown で出力するスクリプト（方針書 16 章）。
 *
 * TypeDoc は export された宣言しか載せないため、`useXxx()` やストアの setup 関数の中に書いた
 * 状態（ref）・算出値（computed）・関数・ライフサイクル（watch / onMounted など）は仕様書に出ない。
 * このスクリプトは TypeScript の構文木からそれらを拾い、直前の TSDoc（`/** *\/`）と合わせて一覧にする。
 *
 * - 対象: `src/` 配下の `.ts` で export している `useXxx` 関数と、`defineStore()` の setup 関数
 * - 出力: `docs/reference/logic.md`（TypeDoc の HTML にも「画面ロジック詳細」として載る）
 * - `--check` を付けると出力せず、説明（TSDoc）のない項目を一覧にして、あれば終了コード 1 で終わる
 *
 * 使い方: `node scripts/gen-logic-docs.mjs [--check]`（通常は `npm run docs` / `npm run docs:check` から呼ぶ）
 */
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'src')
const outFile = path.join(root, 'docs/reference/logic.md')
const checkOnly = process.argv.includes('--check')

/** 状態として扱う呼び出し（初期値の関数名） */
const STATE_CALLS = new Set(['ref', 'shallowRef', 'reactive', 'shallowReactive'])
/** 算出値として扱う呼び出し */
const COMPUTED_CALLS = new Set(['computed'])

/** src 配下の .ts を再帰的に集める（.d.ts は除く。パス順） */
async function findTsFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((e) => {
      const full = path.join(dir, e.name)
      if (e.isDirectory()) return findTsFiles(full)
      return e.name.endsWith('.ts') && !e.name.endsWith('.d.ts') ? [full] : []
    }),
  )
  return nested.flat().sort()
}

/** ノードの直前にある最後の `/** *\/` を、記号を除いたテキストにする（なければ空文字） */
function leadingDoc(node, text) {
  const ranges = ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []
  const docs = ranges.filter((r) => text.startsWith('/**', r.pos))
  const last = docs.at(-1)
  if (!last) return ''
  return text
    .slice(last.pos + 3, last.end - 2)
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim()
}

/** TSDoc を本文と `@param` に分ける */
function splitDoc(doc) {
  const params = {}
  const body = []
  let current = null
  for (const line of doc.split('\n')) {
    const m = /^@param\s+(\w+)\s*-?\s*(.*)$/.exec(line)
    if (m) {
      current = m[1]
      params[current] = m[2]
      continue
    }
    if (/^@\w+/.test(line)) {
      current = null
      body.push(line)
      continue
    }
    if (current) params[current] += ` ${line.trim()}`
    else body.push(line)
  }
  return { body: body.join('\n').trim(), params }
}

/** 関数宣言・アロー関数の引数を `名前: 型` の配列にする */
function paramsOf(fn, sf) {
  return fn.parameters.map((p) => ({
    name: p.name.getText(sf),
    type: p.type ? p.type.getText(sf) : '',
    optional: !!p.questionToken || !!p.initializer,
  }))
}

/** 呼び出し式の関数名（`watch(...)` → 'watch'、`store.reset()` → 'store.reset'） */
function calleeName(call, sf) {
  return call.expression.getText(sf)
}

/** コメントを除いて 1 行にしたコード */
const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed })

/**
 * 表に載せる短いコードを返す。コメントを除いて 1 行にし、長いときは最初の `{` 以降（処理の中身）を `…` に縮める。
 * 例: `watch(idValue, () => { … })`
 */
function codeHead(node, sf) {
  const flat = printer
    .printNode(ts.EmitHint.Unspecified, node, sf)
    .replace(/\s+/g, ' ')
    .replace(/;$/, '')
    .trim()
  if (flat.length <= 60) return flat
  const brace = flat.indexOf('{')
  const head = brace > 0 ? `${flat.slice(0, brace + 1)} … }` : flat
  const tail = brace > 0 && flat.endsWith(')') ? ')' : ''
  const short = head + tail
  return short.length > 90 ? `${short.slice(0, 87)}…` : short
}

/** 関数として扱う初期値か（アロー関数・関数式） */
const isFunctionInit = (init) => !!init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))

/** 初期値が `name(...)` の呼び出しで、name が set に含まれるか */
function isCallOf(init, set) {
  return !!init && ts.isCallExpression(init) && set.has(init.expression.getText())
}

/**
 * setup 関数（useXxx の本体・defineStore の第 2 引数）の直下の文を分類する。
 * 戻り値の return 文と、import 済みのものを取り出すだけの文（分割代入）は対象外。
 */
function analyzeBody(body, sf, text) {
  const result = { states: [], computeds: [], functions: [], effects: [] }
  for (const stmt of body.statements) {
    if (ts.isReturnStatement(stmt)) continue
    const doc = leadingDoc(stmt, text)
    if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      result.functions.push({ name: stmt.name.text, params: paramsOf(stmt, sf), async: !!stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword), doc })
      continue
    }
    if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue // 分割代入（storeToRefs など）は依存の取り出しなので対象外
        const name = decl.name.text
        const init = decl.initializer
        const declDoc = stmt.declarationList.declarations.length > 1 ? leadingDoc(decl, text) : doc
        if (isFunctionInit(init)) {
          const isAsync = !!init.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword)
          result.functions.push({ name, params: paramsOf(init, sf), async: isAsync, doc: declDoc })
        } else if (isCallOf(init, STATE_CALLS)) {
          result.states.push({ name, code: init.getText(sf), doc: declDoc })
        } else if (isCallOf(init, COMPUTED_CALLS)) {
          result.computeds.push({ name, doc: declDoc })
        }
      }
      continue
    }
    if (ts.isExpressionStatement(stmt) || ts.isIfStatement(stmt)) {
      const expr = ts.isExpressionStatement(stmt) ? stmt.expression : null
      const call = expr && ts.isCallExpression(expr) ? expr : null
      result.effects.push({ name: call ? calleeName(call, sf) : 'setup 時に実行', code: codeHead(stmt, sf), doc })
    }
  }
  return result
}

/** ファイルから対象（export の useXxx と defineStore）を探す */
function findTargets(sf) {
  const targets = []
  for (const stmt of sf.statements) {
    const exported = stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!exported) continue
    if (ts.isFunctionDeclaration(stmt) && stmt.name && /^use[A-Z]/.test(stmt.name.text) && stmt.body) {
      targets.push({ name: stmt.name.text, kind: 'composable', body: stmt.body, params: paramsOf(stmt, sf) })
      continue
    }
    if (!ts.isVariableStatement(stmt)) continue
    for (const decl of stmt.declarationList.declarations) {
      const init = decl.initializer
      if (!ts.isIdentifier(decl.name) || !init || !ts.isCallExpression(init)) continue
      if (init.expression.getText(sf) !== 'defineStore') continue
      const setup = init.arguments[1]
      if (setup && isFunctionInit(setup) && ts.isBlock(setup.body)) {
        targets.push({ name: decl.name.text, kind: 'store', body: setup.body, params: [] })
      }
    }
  }
  return targets
}

/** 表のセルに入れられるように改行と | を逃がし、TSDoc のリンクをコード表記にする */
const cell = (s) =>
  String(s ?? '')
    .replace(/\{@link\s+([^}|]+?)(?:\s*\|\s*([^}]+?))?\s*\}/g, (_, t, l) => `\`${l ?? t}\``)
    .replace(/\|/g, '\\|')
    .replace(/\n+/g, '<br>')

const signature = (f) =>
  `${f.async ? 'async ' : ''}${f.name}(${f.params.map((p) => `${p.name}${p.optional ? '?' : ''}${p.type ? `: ${p.type}` : ''}`).join(', ')})`

function table(head, rows) {
  if (rows.length === 0) return '（なし）\n'
  return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n') + '\n'
}

function renderFunction(f) {
  const { body, params } = splitDoc(f.doc)
  const lines = [`#### \`${signature(f)}\``, '', body || '（説明なし）', '']
  if (f.params.length > 0) {
    lines.push(table(['引数', '型', '説明'], f.params.map((p) => [`\`${p.name}\``, p.type, params[p.name] ?? ''])))
  }
  return lines.join('\n')
}

function renderTarget(rel, t, a) {
  const kindLabel = t.kind === 'store' ? 'ストア' : '画面ロジック・composable'
  return [
    `## ${t.name}`,
    '',
    `\`${rel}\`（${kindLabel}）。戻り値・引数・全体の説明は TS 仕様の \`${t.name}\` を見てください。`,
    '',
    '### 状態（ref）',
    '',
    table(['名前', '初期値', '説明'], a.states.map((s) => [`\`${s.name}\``, `\`${s.code}\``, s.doc])),
    '### 算出値（computed）',
    '',
    table(['名前', '説明'], a.computeds.map((c) => [`\`${c.name}\``, c.doc])),
    '### 中の関数',
    '',
    a.functions.length ? a.functions.map(renderFunction).join('\n') : '（なし）\n',
    '### setup 時の処理・ライフサイクル（watch / onMounted など）',
    '',
    table(['呼び出し', 'コード', 'いつ・何をするか'], a.effects.map((e) => [`\`${e.name}\``, `\`${e.code}\``, e.doc])),
  ].join('\n')
}

/** 説明の抜けを集める（--check 用） */
function findMissing(rel, t, a) {
  const at = `${rel} ${t.name}`
  return [
    ...a.states.filter((x) => !x.doc).map((x) => `${at}: 状態 ${x.name}`),
    ...a.computeds.filter((x) => !x.doc).map((x) => `${at}: 算出値 ${x.name}`),
    ...a.functions.filter((x) => !x.doc).map((x) => `${at}: 関数 ${x.name}`),
    ...a.effects.filter((x) => !x.doc).map((x) => `${at}: ${x.name}（${x.code}）`),
  ]
}

async function main() {
  const files = await findTsFiles(srcDir)
  const sections = []
  const missing = []
  let count = 0
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join('/')
    const text = await readFile(file, 'utf8')
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
    for (const t of findTargets(sf)) {
      const a = analyzeBody(t.body, sf, text)
      count++
      missing.push(...findMissing(rel, t, a))
      sections.push(renderTarget(rel, t, a))
    }
  }

  if (checkOnly) {
    if (missing.length === 0) {
      console.log(`画面ロジック・ストア ${count} 件: 中の処理の説明の抜けはありません`)
      return
    }
    console.error(`中の処理で説明（/** */）のない項目が ${missing.length} 件あります:\n${missing.map((m) => `  - ${m}`).join('\n')}`)
    process.exitCode = 1
    return
  }

  const header = [
    '---',
    'title: 画面ロジック詳細',
    '---',
    '',
    '# 画面ロジック詳細（useXxx・ストアの中の処理）',
    '',
    '`npm run docs` で `src/**/*.ts` から自動生成したファイルです。手で編集しないでください（方針書 16 章）。',
    '`useXxx()` やストアの中に書いた状態・算出値・関数・ライフサイクル（watch / onMounted など）を、直前の TSDoc と合わせて載せています。',
    '',
  ].join('\n')
  await mkdir(path.dirname(outFile), { recursive: true })
  await writeFile(outFile, header + '\n' + sections.join('\n---\n\n'))
  console.log(`画面ロジック・ストア ${count} 件の中の処理を ${path.relative(root, outFile)} に出力しました`)
}

await main()
