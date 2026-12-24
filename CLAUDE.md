# Project: vue-project--261217

## Overview
Vite + Vue 3 + Vuetify 4 で作る Android アプリ風の業務アプリ（最終的に Capacitor 8 でネイティブ化）。
**設計方針は [docs/architecture.md](docs/architecture.md) が正。実装前に必ず読み、それに従う。**

## Tech Stack
- Vite 7 / Vue 3.5（`<script setup lang="ts">`）/ TypeScript 5.9 / vue-tsc
- Vuetify **4.4 系**（2026-12-21 に 3.13 から移行。CSS を足さず Vuetify の部品を並べるだけで画面を作る）。文字の大きさは MD3 のクラス（`text-headline-small`・`text-title-medium`・`text-body-medium`・`text-body-small` など。v3 の `text-h5`・`text-subtitle-1`・`text-caption` は使えない）。アイコンは mdi
- vue-router 4（hash 履歴）/ Pinia 3
- Capacitor **8.7 系に固定**（`@capacitor/core`・`android`・`cli` のみ。公式プラグインは入れない）
- ESLint・Prettier・Vitest は**まだ入れていない**（実装がそろった後に導入する予定）

## Common Commands
- 依存のインストール: `npm ci`（`npm install` は lock を書き換えるので、依存を追加・更新するときだけ使う。Node 24 系・npm 11 系に固定＝`.nvmrc`・`engines`・`.npmrc` の `engine-strict`）
- 開発サーバー: `npm run dev`
- 型チェック: `npm run type-check`
- ビルド（型チェック込み）: `npm run build`
- 仕様書の生成: `npm run docs`（`docs/reference/html/index.html` をブラウザで開く。Markdown は `docs/reference/markdown/`、Vue 部品は `docs/reference/components.md`、useXxx・ストアの中の処理は `docs/reference/logic.md`）
- TSDoc の抜けチェック: `npm run docs:check`（最後に `check:portable` も動く）
- 持ち出しチェック: `npm run check:portable`（layouts・components/ui・PoC の業務のページ一式が vue・vue-router・vuetify だけを使っているか）
- Android（Capacitor 8）: `npm run android:sync`（web ビルド→`cap sync android`）、`npm run android:apk`（＋ `./gradlew assembleDebug`）。JDK 21・Android SDK 36 が必要（README「Android ビルド」）

## Code Style
- **REQUIRED**: ページは `features/<業務>/pages/<画面>/index.vue`（画面が 1 つの業務は `pages/index.vue`）。`MainLayout` で包み、テンプレートと `useXxxPage()` の呼び出しだけを書く。ロジックは `features/<業務>/composables/useXxxPage.ts` に書く（方針書 2 章・5 章）
- **REQUIRED**: 業務の部品は `features/<業務>/components/` に置く。値はページ（`useXxxPage()`）が持ち、部品には `v-model`（部品側は `defineModel`）で渡す。部品は props を直接書き換えず、値・判定ロジックを持たない。emit は操作（カードを押した等）を知らせるときだけ（方針書 6.5）
- **REQUIRED**: 画面から `v-btn` 等を直接使わず `components/ui/` の `Base〜` を使う（方針書 8 章）
- **REQUIRED**: 通信はページ（`useXxxPage()`）→ 業務 API（`features/<業務>/api.ts`）→ 通信用メソッド（orval の生成クライアント）の 3 段。ページから通信用メソッドを直接呼ばない。業務 API は `callApi` で包んで呼ぶ・まとめるだけで型の変換はしない。ストアはデータ置き場（state・setter・reset）のみで、業務ごとにレスポンス用（`responseStore.ts`。レスポンスを通信用の型のまま置く）と UI 用（`uiStore.ts`。画面をまたいで残す検索条件などの UI の状態）の 2 つに分ける。変換（Input → リクエスト、レスポンス → モデル／View）はページロジック、同じ業務の画面に共通の変換は `features/<業務>/converters.ts`（方針書 5.3・6 章・13 章。データ層を分けた後）
- **REQUIRED**: 関数は 50 行以内、ファイルは 300 行以内を目安に分割（コメント行は数えない）
- **REQUIRED**: すべての関数・型・ストア・composable・コンポーネント（props / emits / slots / v-model）、および `useXxx()`・ストアの中の状態・算出値・関数・watch / onMounted などに日本語の TSDoc を厚めに書く。書き方は方針書 16 章と `.claude/rules/documentation.md`
- **REQUIRED**: 今は PoC。業務は見本データ（`sampleData.ts`）とページごとのモデル型（`<業務><画面>Model`）で作り、子・孫にはモデルの一部を v-model で渡す（方針書 2.2・6.6）。`layouts/`・`components/ui/`・PoC の業務のページ一式からは `@/shared/`・`@/router/`・pinia を import しない（別のプロジェクトへ持っていけるように。方針書 2.1、`docs/guides/porting.md`）
- 命名は方針書 7 章。`features/A` から `features/B` を import しない
- コード中のコメントとコミットメッセージの本文は日本語（方針書・既存コミットに合わせる）。コミットの種別は Conventional Commits（`feat:` `fix:` `docs:` など）

## Workflow
1. 既存コードと方針書を読んでから変更する。**新しい画面を作るときは [docs/guides/new-screen.md](docs/guides/new-screen.md)（手引き・雛形・チェックリスト）に従う**（`/new-screen <説明>` でも作れる）
2. `npm run build`（vue-tsc + vite build）と `npm run docs:check`（TSDoc の抜けチェック）が通ってからコミットする
3. 1 PR = 1 機能。作業ブランチから PR を作る。マージ後は作業ブランチを削除する
4. **マージに人の承認は不要**: ビルドが通り、自分でレビュー（`/review`）して問題がなければ、PR を作った Claude がそのままマージしてよい（.claude/rules/git-workflow.md）

## Directory Structure
- `src/layouts/MainLayout/` 全画面共通のレイアウト（MainLayout = header / main / footer、MainHeader・MainFooter）
- `src/components/ui/` 全業務共通の UI 部品（Vuetify のラッパー Base〜・CardList・types.ts）
- `src/features/<業務>/` 業務単位。`pages/`（ページ＝index.vue）・`components/`（業務の部品）・`composables/`（useXxxPage）と types / api / converters / responseStore・uiStore / link / routes。業務に属さない画面（start / home / scan / link）も同じ形で `features/` に置く
- `src/shared/` 業務共通ロジック（api=callApi、scan=読み取り、link=紐づけ、notify=通知・確認、navigation=離脱確認、rules）
- `src/api/client/` 通信用メソッド（今は仮実装。将来 orval 生成物に置き換え）
- `docs/guides/` 作業の手引き（`new-screen.md` = 新しい画面の作り方、`porting.md` = 画面を別のプロジェクトへ持っていく手順、`native-plugin.md` = 自作プラグインの決まりと JS とのやりとり、`rfid.md` = RFID の基礎と読み書き・制御の注意点）
- `docs/plans/` 実装計画（`/plan` の出力先）
- `docs/sequences/` 画面ごとのイベントシーケンス図（Mermaid、1 イベント 1 ファイル。画面やイベントを変えたら直す）
- `docs/checklist/` TODO チェックリスト（Excel。技術の決めごと＝`スマホアプリ開発TODOチェックリスト.xlsx`、現場運用の検討事項＝`現場運用の検討事項TODOリスト.xlsx`。方針が決まったら状態を直す）
- `docs/diagrams/` アーキテクチャ図（draw.io。1=全体を UI／ロジック／ネイティブの 3 帯、2=プラグイン、3=ページの構成）
- `docs/reference/` 仕様書（`npm run docs` の生成物。コミットしない）
- `scripts/` 仕様書の生成・チェック用スクリプト
- `android/` Capacitor 8 の Android プロジェクト（コミットする）。自作プラグインは `android/app/src/main/java/jp/example/gyomuapp/externalreader/`（SDK ごとに `camera/`・`device/`）、メーカー SDK は `android/app/libs/`（方針書 12.8）
