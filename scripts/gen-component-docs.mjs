/**
 * Vue コンポーネントの仕様書（props / emits / slots）を Markdown で出力するスクリプト（方針書 16 章）。
 *
 * - `src/` 配下の `.vue` を vue-docgen-api で解析し、`docs/reference/components.md` に 1 ファイルで書き出す。
 * - コンポーネントの説明は `<script setup>` の先頭にある `/** ... *\/` を使う
 *   （vue-docgen-api は `defineOptions` がないと拾わないため、このスクリプトで読み取る）。
 * - `--check` を付けると出力せず、説明のないコンポーネント・props・emits・slots を一覧にして、あれば終了コード 1 で終わる。
 *
 * 使い方: `node scripts/gen-component-docs.mjs [--check]`（通常は `npm run docs` / `npm run docs:check` から呼ぶ）
 */
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue-docgen-api'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'src')
const outFile = path.join(root, 'docs/reference/components.md')
const checkOnly = process.argv.includes('--check')

/** src 配下の .vue を再帰的に集める（パス順） */
async function findVueFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((e) => {
      const full = path.join(dir, e.name)
      if (e.isDirectory()) return findVueFiles(full)
      return e.name.endsWith('.vue') ? [full] : []
    }),
  )
  return nested.flat().sort()
}

/** `<script setup>` 先頭の TSDoc（最初の import 等より前）を説明文として取り出す */
function leadingDoc(source) {
  const m = /<script[^>]*>\s*\/\*\*([\s\S]*?)\*\//.exec(source)
  if (!m) return ''
  return m[1]
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim()
}

/** 型情報を Markdown 表に載せる文字列にする */
function typeText(type) {
  if (!type) return ''
  if (type.name === 'union' && type.elements) return type.elements.map((e) => e.name).join(' | ')
  if (type.name === 'Array' && type.elements) return `${type.elements.map((e) => e.name).join(', ')}[]`
  if (type.names) return type.names.join(' | ')
  return type.name ?? ''
}

/** TSDoc のリンク `{@link X}` / `{@link a!X | 表示名}` を Markdown のコード表記にする */
const unlink = (text) =>
  String(text ?? '').replace(/\{@link\s+([^}|]+?)(?:\s*\|\s*([^}]+?))?\s*\}/g, (_, target, label) => `\`${label ?? target}\``)

/** 表のセルに入れられるように改行と | を逃がす */
const cell = (text) => unlink(text).replace(/\|/g, '\\|').replace(/\n+/g, '<br>')

/**
 * `defineModel` を props（modelValue）と emits（update:modelValue）に足す。
 * vue-docgen-api は defineModel を拾わないため、直前の TSDoc と型引数をソースから読み取る（名前付き v-model にも対応）。
 */
function addModels(source, doc) {
  const re = /(?:\/\*\*((?:[^*]|\*(?!\/))*)\*\/\s*)?const\s+\w+\s*=\s*defineModel<([^>]+(?:<[^>]*>)?[^>]*)>\(\s*(?:'([^']+)'\s*,?\s*)?(\{[^)]*\})?\s*\)/g
  const props = [...(doc.props ?? [])]
  const events = [...(doc.events ?? [])]
  for (const m of source.matchAll(re)) {
    const description = (m[1] ?? '').replace(/^\s*\* ?/gm, '').trim()
    const name = m[3] ?? 'modelValue'
    const defaultValue = /default:\s*([^,}]+)/.exec(m[4] ?? '')?.[1]?.trim()
    props.push({ name, type: { name: m[2].trim() }, required: false, description, defaultValue: defaultValue && { value: defaultValue } })
    events.push({ name: `update:${name}`, type: { names: [m[2].trim()] }, description: `v-model（${name}）の値が変わったときに通知する（値: ${description.replace(/^v-model:\s*/, "")}）` })
  }
  return { ...doc, props, events }
}

function propsTable(props = []) {
  if (props.length === 0) return '（なし）\n'
  const rows = props.map(
    (p) =>
      `| \`${p.name}\` | ${cell(typeText(p.type))} | ${p.required ? '必須' : '任意'} | ${cell(p.defaultValue?.value ?? '')} | ${cell(p.description)} |`,
  )
  return ['| 名前 | 型 | 必須 | 既定値 | 説明 |', '| --- | --- | --- | --- | --- |', ...rows].join('\n') + '\n'
}

function eventsTable(events = []) {
  if (events.length === 0) return '（なし）\n'
  const rows = events.map((e) => `| \`${e.name}\` | ${cell(typeText(e.type))} | ${cell(e.description)} |`)
  return ['| 名前 | 引数の型 | 説明 |', '| --- | --- | --- |', ...rows].join('\n') + '\n'
}

function slotsTable(slots = []) {
  if (slots.length === 0) return '（なし）\n'
  const rows = slots.map((s) => {
    const bindings = (s.bindings ?? []).map((b) => b.name).join(', ')
    return `| \`${s.name}\` | ${cell(bindings)} | ${cell(s.description)} |`
  })
  return ['| 名前 | スロットに渡す値 | 説明 |', '| --- | --- | --- |', ...rows].join('\n') + '\n'
}

/** 説明の抜けを集める（--check 用）。動的スロット転送（`#[name]`）は説明不要として除く */
function findMissing(rel, doc) {
  const missing = []
  if (!doc.description) missing.push(`${rel}: コンポーネントの説明`)
  for (const p of doc.props ?? []) if (!p.description) missing.push(`${rel}: props.${p.name}`)
  for (const e of doc.events ?? []) if (!e.description) missing.push(`${rel}: emits.${e.name}`)
  for (const s of doc.slots ?? []) if (!s.description && s.name !== 'name') missing.push(`${rel}: slots.${s.name}`)
  return missing
}

/**
 * 見出しにする部品名。ページは `pages/.../index.vue` なのでファイル名では区別できず、
 * フォルダのパス（例: `features/customer/pages/search`）を名前にする
 */
function componentName(rel) {
  const base = path.basename(rel, '.vue')
  if (base !== 'index') return base
  return path.dirname(rel).split(path.sep).join('/').replace(/^src\//, '')
}

function section(rel, doc) {
  const name = componentName(rel)
  return [
    `## ${name}`,
    '',
    `\`${rel}\``,
    '',
    unlink(doc.description) || '（説明なし）',
    '',
    '### Props',
    '',
    propsTable(doc.props),
    '### Emits',
    '',
    eventsTable(doc.events),
    '### Slots',
    '',
    slotsTable(doc.slots),
  ].join('\n')
}

async function main() {
  const files = await findVueFiles(srcDir)
  const sections = []
  const missing = []
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join('/')
    const source = await readFile(file, 'utf8')
    const parsed = await parse(file, { alias: { '@': srcDir } })
    const doc = addModels(source, { ...parsed, description: leadingDoc(source) || parsed.description })
    missing.push(...findMissing(rel, doc))
    sections.push(section(rel, doc))
  }

  if (checkOnly) {
    if (missing.length === 0) {
      console.log(`コンポーネント ${files.length} 件: 説明の抜けはありません`)
      return
    }
    console.error(`説明のない項目が ${missing.length} 件あります:\n${missing.map((m) => `  - ${m}`).join('\n')}`)
    process.exitCode = 1
    return
  }

  const header = [
    '---',
    'title: Vueコンポーネント仕様',
    '---',
    '',
    '# コンポーネント仕様（props / emits / slots）',
    '',
    '`npm run docs` で `src/**/*.vue` から自動生成したファイルです。手で編集しないでください（方針書 16 章）。',
    '画面ロジック（`composables/useXxxPage.ts`）や Props 型（`types.ts` など）の詳細は、TypeDoc の仕様を見てください。',
    '',
  ].join('\n')
  await mkdir(path.dirname(outFile), { recursive: true })
  await writeFile(outFile, header + '\n' + sections.join('\n---\n\n'))
  console.log(`コンポーネント ${files.length} 件の仕様を ${path.relative(root, outFile)} に出力しました`)
}

await main()
