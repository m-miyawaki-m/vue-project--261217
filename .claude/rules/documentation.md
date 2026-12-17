# Documentation Rules（TSDoc と仕様書）

詳しくは docs/architecture.md 16 章。ここは要点だけ。

- **REQUIRED**: export する関数・composable・ストア・クラス・interface・type・定数に TSDoc（`/** */`）を書く。日本語で厚めに
  - 1 行目に要約、空行のあと詳しい説明（いつ・なぜ使うか、処理の流れ、未入力・0 件・エラー時の扱い）。方針書の章を添える
  - 引数ごとに `@param 名前 - 説明`、戻り値は `@returns`、例外は `@throws`、注意点は `@remarks`、使い方は `@example`（```ts で囲み、実際のコードと同じ書き方）
  - composable・ストアは `@returns` に戻り値のメンバーを 1 行ずつ全部書く
  - interface のプロパティは 1 つずつ説明（形式・単位・未入力時の値）。既定値は `@defaultValue`
  - ファイル先頭（import より前）に何のファイルかを書き、`@packageDocumentation` で締める
- **REQUIRED**: Vue コンポーネントは `<script setup>` の先頭（import より前）に `/** */` で部品の説明を書く。props（`defineProps` の各項目、または `.ts` の Props interface）、emits（`defineEmits` の各項目）、v-model（`defineModel` の直前）、slots（`<slot>` の直前の `<!-- @slot 説明 -->`）にも説明を書く
- export しない関数・定数にも 1 行の `/** */` を付ける
- **REQUIRED**: `useXxx()`・ストアの setup 関数の中の、状態（`ref`）・算出値（`computed`）・関数・`watch` / `onMounted` / `onBeforeRouteLeave` / `useScanResult` などの呼び出しにも、直前に `/** */` を書く（`watch` などは「いつ: 何をするか」の形。`//` は不可）。`scripts/gen-logic-docs.mjs` が拾って仕様書の「画面ロジック詳細」に載せる
- 別モジュールの宣言へのリンクが解決できないときは `{@link shared/api/ApiError!ApiError | ApiError}` の形にする。`.vue` のコメントでは `{@link}` を使わない
- コードを変えたらコメントも直す（コメントと動きが食い違うのはバグと同じ扱い）
- コミット前に `npm run docs:check` を通す。仕様書は `npm run docs` で生成し、`docs/reference/` はコミットしない
