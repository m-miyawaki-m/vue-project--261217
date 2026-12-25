# 設計方針書（Vue 3 + Vuetify 4 + Vite）

## 0. 概要（先に結論）

| 項目 | 方針 |
| --- | --- |
| 基盤 | Vite + Vue 3（`<script setup lang="ts">`）+ Vuetify 4（4.4 系）+ TypeScript |
| UI 部品 | **Vuetify のコンポーネントのみ**。独自 CSS・他 UI ライブラリは原則禁止（Vuetify のユーティリティクラスで調整） |
| 画面遷移 | `App（起動画面）→ Home（メニュー）→ 業務（検索 → 一覧 → 詳細）`。vue-router（Capacitor 前提で hash 履歴） |
| 画面サイズ | スマホ縦画面（幅 360〜430px）を基準に作る。PC で開いても幅 430px に固定して中央表示 |
| スクリプト分離 | ページは `features/<業務>/pages/<画面>/index.vue`、そのロジックは `features/<業務>/composables/useXxxPage.ts` の `useXxxPage()` に書く。`.vue` 側はマクロ（`defineProps` 等）と `useXxxPage()` 呼び出しだけ（5 章） |
| 部品との受け渡し | 値はページ（`useXxxPage()`）が持ち、業務の部品（`features/<業務>/components/`）には `v-model`（`defineModel`）で渡す。部品は値もロジックも持たない。emit は「押した」などの操作を知らせるときだけ（6.5） |
| UI 部品のラップ | ボタン・トグル・プルダウン・入力欄などは **Vuetify 部品をラップした共通部品（`Base〜`）** を画面に配置する。画面から `v-btn` 等を直接使わない（8 章） |
| レイアウト継承 | 共通レイアウト `MainLayout.vue`（header / main / footer）で各ページを**ラップ**する方式。header は `MainHeader`（戻る＋タイトル）、footer は `MainFooter`、main に部品を並べる。必要な画面だけスロットで上書き（4 章） |
| フッター | 全画面で共通部品 **`MainFooter` を 1 つだけ**使う。中身は画面ごとに「フッター項目の定義配列」で指定し、**アイコンで画面遷移／メニューをボトムシートで表示／ボタン（検索等）** の 3 種類を組み合わせられる。見た目はアイコン主体で**最大 5 個**（4.6） |
| 画面の型 | **ページごとにモデル型を 1 つ**（`<業務><画面>Model`）持ち、子・孫にはその一部を v-model で渡す。ページ間は小さな型だけ（検索条件はクエリ、ID は URL）。共通の型は業務の `types.ts` に 1 回だけ書く（6.6）。データ層を分けた後は、レスポンス用ストアにレスポンス（通信用の型のまま）を置き、各ページの `useXxxPage()` がそこから自分のモデル・表示 `XxxView` に変換する（5.3） |
| 持ち出し | `layouts/`・`components/ui/`・PoC の業務（start・home・customer）のページ一式は、**vue・vue-router・vuetify だけで動く**（このプロジェクトの通知・通信・ストアを呼ばない）。別のプロジェクトにはフォルダをコピーし、向こうのルーターに `routes.ts` の配列を足すだけで動く（2.1） |
| 段階 | **今は PoC（ワイヤーフレームの代わり）**。顧客業務は見本データのべた書き（`sampleData.ts`）でストア・通信なし。ストア・業務 API の節（5.3・6.2〜6.4・13 章）はデータ層を分けた後の形（2.2） |
| 一覧 | 共通部品 `CardList`（`v-card` を縦に並べる）。表示項目は画面ごとの定義配列で自由に指定し、カード押下で詳細へ遷移 |
| 読み取り | バーコード・QR・OCR・RFID は**共通の読み取り画面 1 つ**（`/scan`）。呼び出し元のパラメータで使えるモードを切り替える。プレビューは置かず、「読み取り」ボタンで読み取るたびに結果が一覧に追加され、「確定」で呼び出し元の入力項目に返す。読み取り処理はモード別の `.ts`（今は仮実装）で、その下に**読み取りデバイス層（端末カメラ／外部機器）** を置き、モードごとにどちらを使うかを設定で切り替える。外部機器はメーカー SDK（`.aar`）を**自作の Capacitor プラグイン**で包んで呼ぶ（12.8）。読み取った値を ○○ID に紐づける**共通の紐づけ画面**もある（12 章） |
| 状態管理 | Pinia（読み取り・通知など shared の共通処理）。業務のストアはデータ層を分けるときに作り、**レスポンス用（`responseStore.ts`）と UI 用（`uiStore.ts`）の 2 つ**に分ける（6.2）。PoC の顧客はストアなし（検索条件は URL のクエリで一覧へ渡し、戻るときもクエリで戻す） |
| 通信 | **ページ（`useXxxPage()`）→ 業務 API（`features/<業務>/api.ts`）→ 通信用メソッド（orval の生成クライアント）** の一方向。ページから通信用メソッドを直接呼ばない。業務 API は `callApi()` で包んで呼ぶ・複数の呼び出しをまとめるだけで、**型の変換はしない**（変換はページロジック）。通信用メソッドは orval で自動生成する前提で、**今は orval を導入せず仮実装（モック）** を置く（13 章） |
| 構成 | 業務単位のフォルダ（`src/features/<業務名>/`）に `pages/`（ページ）・`components/`（業務の部品）・`composables/`（画面ロジック）とストア・API・型をまとめる。業務に属さない画面（start / home / scan / link）も同じ形（2 章） |
| コメント・仕様書 | Javadoc 相当として **TSDoc**（`/** */` と `@param` `@returns` など）を全ファイルに書き、**`npm run docs`** で仕様書（TS は TypeDoc で HTML／Markdown、Vue コンポーネントは vue-docgen-api で props／emits／slots の一覧）を生成する。抜けは `npm run docs:check` で検出する（16 章） |

---

## 1. 技術スタックとバージョン方針

| パッケージ | バージョン | 備考 |
| --- | --- | --- |
| vue | ^3.5 | |
| vuetify | ~4.4 | 2026-12-21 に 3.13 から移行（ユーザー指示）。スタイルは CSS レイヤー、文字の大きさは MD3 のクラス（`text-headline-small`・`text-title-medium`・`text-body-*`）、ボタンは大文字変換なし |
| vite | ^7 | |
| @vitejs/plugin-vue | 最新 | |
| vite-plugin-vuetify | ^2 | 使用コンポーネントの自動インポート（tree-shaking） |
| vue-router | ^4 | |
| pinia | ^3 | |
| @mdi/font | 最新 | アイコン（Vuetify 標準の MDI） |
| typescript / vue-tsc | 最新 | 型チェックは `vue-tsc --noEmit` |
| eslint / prettier | create-vue 標準構成 | |
| @capacitor/core / cli / android | ~8.7（**Capacitor 8 に固定**） | 導入済み（`capacitor.config.ts`・`android/`）。npm の latest は Capacitor 9 系なので `@capacitor/core@8` のように明示する。Capacitor のプラグインも **8.x 対応版**を選ぶ。公式プラグイン（カメラ等）は入れていない（カメラも付属機器もメーカー SDK で制御するため。12.8） |

**Capacitor 8 の前提（Android ビルドに必要なもの）**

| 項目 | 要件 |
| --- | --- |
| Node.js | 22 以上（このプロジェクトは 24 系に固定） |
| JDK | 21 |
| Android Studio | Otter（2025.2.1）以上 |
| Android SDK | minSdk 24 / compileSdk 36 / targetSdk 36 |
| Gradle | Android Gradle Plugin 8.13.0、Gradle 8.14.3、Kotlin を使う場合 2.2.20 |
| 画面の端 | edge-to-edge 前提（`adjustMarginsForEdgeToEdge` は廃止）。ステータスバー等の余白は CSS の `env(safe-area-inset-*)` で取る |

- 出典: [Capacitor 8 への更新ガイド](https://capacitorjs.com/docs/updating/8-0)、[Android カスタムコード（v8）](https://capacitorjs.com/docs/v8/android/custom-code)
- **注意**: 公式ドキュメント上は Capacitor 9 が最新で、v8 のドキュメントは「メンテナンス終了」と表示されている。プラグインも新しい版は Capacitor 9 向けになっていく（例: `@capacitor-mlkit/barcode-scanning` は 8.x が Capacitor 8 対応、9.x は Capacitor 9 以上）。Capacitor 8 を使う間は各プラグインの **8.x 系に固定**し、9 への更新は別途判断する。

「Vuetify の部品以外使わない」の解釈:

- **OK**: Vuetify コンポーネント、Vuetify ユーティリティクラス（`d-flex`, `pa-4`, `text-h6` 等）、Vuetify テーマ、MDI アイコン
- **OK（UI 以外）**: vue-router、pinia、日付等のユーティリティ関数
- **NG**: 他の UI コンポーネントライブラリ、生の `<button>` `<input>` `<table>` 等で UI を組むこと、画面ごとの独自 CSS（`<style>` は原則書かない）

---

## 2. ディレクトリ構成

画面まわりのトップレベルは **`layouts/`（共通レイアウト）・`components/ui/`（全業務共通の UI 部品）・`features/`（業務ごとのページ・部品・ロジック）** の 3 つだけにする。業務に属さない画面（開始・メニュー・読み取り・紐づけ）も `features/` に同じ形で置く。

```
src/
├─ main.ts                      # createApp + vuetify + router + pinia
├─ App.vue                      # <v-app> + <router-view/>（幅 430px 固定のみ）
├─ plugins/
│  └─ vuetify.ts                # テーマ・既定値(defaults)・アイコン設定
├─ router/
│  ├─ index.ts                  # createRouter
│  └─ routes.ts                 # 全ルート定義（各 features/<業務>/routes.ts を集約）
├─ layouts/
│  └─ MainLayout/               # 全画面共通のレイアウト（4 章）
│     ├─ MainLayout.vue         # header / main / footer の 3 つの枠
│     ├─ MainHeader.vue         # header: 戻る＋タイトル＋進捗バー
│     ├─ MainFooter.vue         # footer の枠: フッターの部品を均等幅で並べる（4.6）
│     ├─ FooterHome.vue         # footer の部品: ホームへ
│     ├─ FooterNav.vue          # footer の部品: 押すと画面遷移
│     ├─ FooterAction.vue       # footer の部品: 押すとページの関数を呼ぶ
│     ├─ FooterSheet.vue        # footer の部品: 押すとボトムシートでメニュー（中に SheetItem）
│     ├─ SheetItem.vue          # ボトムシートの 1 行（画面遷移または関数）
│     ├─ types.ts               # 部品の props の型
│     └─ composables/           # useMainHeader・useFooterSheet
├─ components/
│  └─ ui/                       # 全業務共通の UI 部品（8 章）
│     ├─ BaseButton.vue         # Vuetify 部品のラッパー Base〜
│     ├─ BaseSelect.vue
│     ├─ ...
│     ├─ CardList.vue / .ts     # カード型一覧（全業務の一覧画面で使う。10 章）
│     └─ types.ts               # 部品の小さな型（SelectOption）
├─ features/                    # 業務単位（業務どうしは import しない）
│  ├─ index.ts                  # 業務の登録（main.ts から呼ぶ）
│  ├─ start/                    # App（最初の画面）
│  │  ├─ pages/index.vue
│  │  ├─ composables/useAppStartPage.ts
│  │  └─ routes.ts
│  ├─ home/                     # Home（メニュー画面）
│  │  ├─ pages/index.vue        # アコーディオン＋遷移だけのボタン（べた書き。業務の追加はボタンを 1 つ足す）
│  │  ├─ composables/useHomePage.ts  # アコーディオンの開閉状態だけ
│  │  └─ routes.ts
│  ├─ scan/                     # 読み取り画面（全業務共通。12 章）
│  │  ├─ pages/index.vue
│  │  ├─ composables/useScanPage.ts・useScanDevice.ts
│  │  └─ routes.ts
│  ├─ link/                     # 紐づけ画面（全業務共通。12.7）
│  │  ├─ pages/index.vue
│  │  ├─ composables/useLinkPage.ts
│  │  └─ routes.ts
│  └─ customer/                 # 例: 顧客業務（画面が 3 つ）
│     ├─ pages/                 # ページ（MainLayout で包み、main に部品を並べるだけ）
│     │  ├─ search/index.vue
│     │  ├─ list/index.vue
│     │  └─ detail/index.vue    # 表示／編集モードを切り替える詳細画面（11 章）
│     ├─ components/            # この業務だけで使う部品（UI 部品を組み合わせて作る。6.5）
│     │  ├─ CustomerConditionForm.vue  # 検索条件の入力欄（子。v-model でモデルの condition を受ける）
│     │  ├─ CustomerEditForm.vue       # 詳細の編集欄（子。v-model でモデルの input を受ける）
│     │  └─ CustomerDetailItem.vue
│     ├─ composables/           # 画面ロジック（ページ 1 つにつき useXxxPage 1 つ。5 章）
│     │  ├─ useCustomerSearchPage.ts
│     │  ├─ useCustomerListPage.ts
│     │  └─ useCustomerDetailPage.ts
│     ├─ routes.ts              # この業務の 3 ルート（持ち出し先のルーターにそのまま足せる）
│     ├─ types.ts               # 共通の型（Customer・CustomerCondition）とページのモデル（6.6）
│     ├─ condition.ts           # 検索条件の初期値・クエリとの変換・絞り込み
│     ├─ sampleData.ts          # 見本データ（PoC。データ層を分けるときに api.ts・ストアに置き換える）
│     │                         #   分けた後は api.ts（業務 API）・responseStore.ts（レスポンスの置き場）・
│     │                         #   uiStore.ts（画面をまたいで残す UI の状態）・converters.ts（画面に共通の変換）を足す
│     ├─ link.ts                # 紐づけ処理の登録（12.7。見本データで ID を確認）
│     └─ index.ts               # 業務の登録（紐づけ処理）
├─ api/
│  └─ client/                   # 通信用メソッド（今は仮実装。orval の生成物に置き換える。13 章）
│     └─ mock.ts                # 仮実装の共通処理（待ち時間など。業務の通信用メソッドはデータ層を分けるときに足す）
└─ shared/                      # 業務共通ロジック（画面を持たない。2 つ以上の業務で使うもの）
   ├─ api/                      # 業務共通の通信ロジック（13 章）
   │  ├─ ApiError.ts            # エラーの共通形
   │  ├─ callApi.ts             # 業務共通ロジック（ローディング・エラー通知・結果の型）
   │  └─ useApiStatus.ts        # 通信中フラグ・エラーメッセージの共有状態（Pinia）
   ├─ notify/                   # 通知・確認ダイアログ（読み取り・紐づけ画面などが使う）
   │  ├─ AppNotifier.vue / .ts  # スナックバー・確認ダイアログの表示（App.vue に 1 つ）
   │  ├─ notifyStore.ts         # 表示内容の置き場（AppNotifier が表示）
   │  ├─ useNotify.ts           # スナックバー・通知ダイアログ
   │  └─ useConfirm.ts          # 確認ダイアログ
   ├─ navigation/
   │  └─ useLeaveGuard.ts       # 変更ありで離れるときの確認（11.2）
   ├─ scan/                     # 読み取りの共通処理（12 章）
   │  ├─ types.ts               # ScanMode / ScanRequest / ScanResult
   │  ├─ useScan.ts             # openScan()（呼び出し）・useScanResult()（結果の受け取り）
   │  ├─ scanStore.ts           # 読み取り結果の受け渡し（Pinia）
   │  ├─ scanItems.ts           # 結果一覧の操作（追加・重複判定・種類名。読み取り画面と紐づけ画面で使う）
   │  ├─ engines/               # モード別の読み取り処理（デバイスを呼ぶだけ。12.4）
   │  │  ├─ barcodeEngine.ts
   │  │  ├─ qrEngine.ts
   │  │  ├─ ocrEngine.ts
   │  │  └─ rfidEngine.ts
   │  └─ devices/               # 読み取りデバイス層（端末カメラ／外部機器。12.8）
   │     ├─ types.ts            # ScanDevice
   │     ├─ deviceConfig.ts     # モードごとに使うデバイスの設定
   │     ├─ getDevice.ts        # 設定と接続状態からデバイスを選ぶ
   │     ├─ cameraDevice.ts     # 端末カメラ（カメラのメーカー SDK。自作プラグイン経由）
   │     ├─ externalDevice.ts   # 付属機器（付属機器のメーカー SDK。自作プラグイン経由）
   │     ├─ sdkReaderDevice.ts  # 上の 2 つの共通の作り方（ExternalReader → ScanDevice）
   │     ├─ externalReader.ts   # 自作プラグインの TS 側定義（registerPlugin）
   │     ├─ externalReaderWeb.ts # 自作プラグインのブラウザ用実装（常に「使えない」）
   │     └─ mockDevice.ts       # 仮実装（ブラウザ・現段階）
   ├─ link/                     # 紐づけ（12.7）
   │  ├─ types.ts               # LinkRequest / LinkHandler
   │  └─ linkHandlers.ts        # 業務ごとの紐づけ処理の登録先
   └─ rules.ts

```

ルール:

- **ページ**は `features/<業務>/pages/<画面>/index.vue`（画面が 1 つの業務は `pages/index.vue`）。`MainLayout` で包み、main に UI 部品・業務の部品を並べるだけにする。
- **画面ロジック**は `features/<業務>/composables/useXxxPage.ts`（ページ 1 つにつき 1 つ。5 章）。
- **業務の部品**は `features/<業務>/components/`。2 つ以上の業務で使う部品は `components/ui/`、ロジックは `shared/` に置く。
- 業務を追加するときは `features/<業務名>/` をコピーして作り、`router/routes.ts` に登録し、メニュー（`features/home/pages/index.vue`）にボタンを 1 つ足すだけで済む形にする。
- `features/A` から `features/B` を import しない（共通化したいものは `components/ui/`・`shared/` へ。読み取り・紐づけの画面は `features/scan`・`features/link` にあるが、他の業務からはルート名で開くだけで import しない）。

### 2.1 持ち出せる範囲（別のプロジェクトへコピーして動かす）

ユーザー指示（2026-12-21）: 「他のプロジェクトに layout と pages と components/ui を持っていって動くレベル。プロジェクト独自の関数呼び出しは不要にしたい。vue-router は向こうのものに設定を足すぐらい」。

- **持ち出せるもの**: `src/layouts/`・`src/components/ui/`・`src/features/home/`・`src/features/customer/`（`index.ts`・`link.ts` は除く。このプロジェクトの紐づけ画面への登録なので）。`features/start/` も同じ形で持ち出せる。
- これらは **vue・vue-router・vuetify だけ**を import する（同じフォルダの中、`@/layouts/`・`@/components/ui/` は可）。`@/shared/`（通知・通信・読み取り）・`@/router/`・`@/api/`・pinia は使わない。`npm run check:portable`（`docs:check` の最後でも動く）で確かめる。
- そのため、ヘルプのダイアログは MainHeader の中に持ち、PoC の画面の通知はページに置いた `BaseSnackbar` に出す。ヘッダーの進捗バーはページが `loading` で渡す（通信中を自動では拾わない）。
- 受け側に必要なもの: Vue 3.5・Vuetify 4（mdi アイコン）・vue-router 4、`@` → `src` の別名（vite と tsconfig）、`<v-app>` の中に `<router-view>`、ルート名 `home` の画面（FooterHome・戻る先がないときに使う）。読み取り画面（ルート名 `scan`）を持っていかないときは、メニューと顧客コード欄の読み取りボタンを外す。
- ルートは各業務の `routes.ts` の配列（`homeRoutes`・`customerRoutes`）を向こうのルーターの `routes` に足すだけ。手順は [docs/guides/porting.md](guides/porting.md)。
- `features/scan`・`features/link` は読み取り機器・紐づけの共通処理（`shared/scan`・`shared/link`）に頼るので、持ち出し対象ではない。

### 2.2 今の段階（PoC）

ユーザー判断（2026-12-21）: 「つくりこみというか PoC」「ワイヤーフレームの代用として、このページで何ができる、データは何を表示する、遷移するぐらいが分かればよい。メソッドの作り込みは必要最小限。部品の共通化は必須」。

- 顧客業務は見本データ（`sampleData.ts`）をべた書きし、ストア・業務 API・通信用メソッド・入力チェック・離脱確認は置かない。検索は条件で見本データを絞り込むだけ、保存は画面の値を書き換えて通知するだけ。
- この方針書の 5.3（Input / View）・6.2〜6.4（ストア）・9〜11 章の雛形のうちストア・業務 API を使う部分・13 章（通信）は、**データ層を分けた後の形**として残している。データ層を分けるときは、`sampleData.ts` を業務 API とストアに置き換え、ページのモデル（6.6）はそのまま使う。

---

## 3. 画面遷移とルーティング

```
/                          → App（最初の画面: アプリ名・開始ボタン等）
 └─ /home                  → Home（メニュー画面）
     └─ /customer/search        → 検索
         ├─ /scan?modes=…       → 読み取り（バーコード／QR／OCR／RFID。結果を検索条件へ返す）
         │   └─ /link?kind=…    → 紐づけ（読み取った値を ○○ID に紐づけて登録）
         └─ /customer/list      → 一覧（カード）
             └─ /customer/:id   → 詳細
```

### 3.1 画面遷移図

番号はワイヤーフレームの画面番号。点線の矢印は画面遷移しない切り替え（モード切替・ボトムシート）。

```mermaid
flowchart LR
  App["1. App<br>最初の画面"] -->|開始| Home["2. Home<br>メニュー"]
  Home -->|顧客を選択| Search["3. 顧客検索"]
  Search -->|検索| List["4. 顧客一覧<br>カード型"]
  List -->|カードを押す| Detail["5. 顧客詳細<br>表示モード"]

  Detail -.->|編集| Edit["7. 顧客詳細<br>編集モード<br>（同じ画面）"]
  Edit -.->|保存・キャンセル| Detail
  Detail -.->|その他| Sheet["6. その他メニュー<br>ボトムシート"]
  Sheet -.->|閉じる・選択| Detail

  Search -->|読み取りアイコン| Scan["8・9. 読み取り<br>バーコード／QR／文字／RFID"]
  Scan -->|確定・キャンセル| Search
  Scan -->|紐づけへ| Link["10. ○○IDに紐づけ"]
  Link -->|読み取りに戻る| Scan
  Link -->|登録・キャンセル<br>（呼び出し元へ）| Search

  classDef common stroke:#1E5AA8,stroke-width:2px
  classDef inplace stroke-dasharray:5 5
  class Scan,Link common
  class Edit,Sheet inplace
```

- 各画面のヘッダー「←」で 1 つ前の画面に戻る。一覧・詳細（表示モード）のフッター「ホーム」で Home に戻る（図では省略）。
- 青枠の読み取り・紐づけは全業務共通の画面。業務の検索画面などから呼び出し、終わると呼び出し元に戻る。

| パス | name | 画面 |
| --- | --- | --- |
| `/` | `start` | AppStartPage（App。最初の画面） |
| `/home` | `home` | HomePage（メニュー） |
| `/<業務>/search` | `<業務>-search` | 検索 |
| `/<業務>/list` | `<業務>-list` | 一覧 |
| `/<業務>/:id` | `<業務>-detail` | 詳細（表示モード／編集モードを同じ画面で切り替え） |
| `/scan` | `scan` | 読み取り（全業務共通。パラメータはクエリで渡す。12 章） |
| `/link` | `link` | 紐づけ（読み取った値を ○○ID に紐づけて登録。12.7） |

- 画面コンポーネントは `() => import(...)` の遅延読み込み。
- 遷移は必ず `name` 指定（`router.push({ name: 'customer-list' })`）。パス文字列の直書きはしない。
- 「戻る」は `router.back()`。履歴がない（直接開いた）場合は親画面へ `push` する（`MainLayout.ts` で共通化）。
- 履歴モード: **Capacitor でネイティブアプリ化する前提のため `createWebHashHistory`** を使う（ブラウザでの開発時もそのまま動く）。
- `App.vue`（Vue のルートコンポーネント）と「App 画面」（`AppStartPage`、最初に表示する画面）は別物。App 画面からは `router.replace({ name: 'home' })` で Home に進み、Home で端末の戻るを押しても App 画面に戻らないようにする。

```ts
// src/features/customer/routes.ts
import type { RouteRecordRaw } from 'vue-router'

export const customerRoutes: RouteRecordRaw[] = [
  {
    path: '/customer/search',
    name: 'customer-search',
    component: () => import('./pages/search/index.vue'),
    meta: { feature: 'customer', title: '顧客検索', parent: 'home' },
  },
  {
    path: '/customer/list',
    name: 'customer-list',
    component: () => import('./pages/list/index.vue'),
    meta: { feature: 'customer', title: '顧客一覧', parent: 'customer-search' },
  },
  {
    path: '/customer/:id',
    name: 'customer-detail',
    component: () => import('./pages/detail/index.vue'),
    props: true,
    meta: { feature: 'customer', title: '顧客詳細', parent: 'customer-list' },
  },
]
```

`meta.parent` は「履歴がないときの戻り先」に使う。

---

## 4. 共通レイアウト（header / main / footer）の継承方式

Vue にはクラス継承がないため、**「共通レイアウトコンポーネントで各画面をラップし、スロットで差し込む」** 方式を採用する。

### 4.1 構造

**ページは MainLayout の 3 つの枠（header / main / footer）に部品を置くだけで作る。** 何をどこに置くかがテンプレートの見た目どおりに並ぶので、別の画面からの移植は「コピーして部品を差し替える」だけで済む。

```
<v-app>                       ← App.vue（1 つだけ）
  <MainLayout>                ← 各ページ（pages/.../index.vue）がこれでラップする
    #header  → <MainHeader>   （戻る＋ページ名＋ヘルプ＋進捗バー。省略すると route.meta.title で出す）
    #default → <v-main>       （main。UI 部品・業務の部品を並べる）
    #footer  → <MainFooter>   （FooterHome / FooterNav / FooterAction / FooterSheet を並べる。省略するとフッターなし）
  </MainLayout>
</v-app>
```

| 枠 | 置く部品 | 置き場所 |
| --- | --- | --- |
| header | `MainHeader`（戻る＋ページ名＋ヘルプ。`title`・`showBack`・`showHelp`・`loading`。右側に足す操作は `#actions` に `BaseIconButton`） | `layouts/MainLayout/` |
| main | UI 部品（`Base〜`・`CardList`）と、それを組み合わせた業務の部品 | `components/ui/`・`features/<業務>/components/` |
| footer | `FooterHome`・`FooterNav`・`FooterAction`・`FooterSheet`＋`SheetItem`（4.6） | `layouts/MainLayout/` |

- `v-app-bar` / `v-main` / `v-footer app` は Vuetify のレイアウトシステムに従い、ヘッダー・フッターの高さ分だけ main が自動で余白を取る。
- ヘッダー・フッターに出すかどうかや、押せるかどうか（`disabled`・`loading`）は、`useXxxPage()` が返す値をそのまま部品の props に渡す。フッター項目の定義配列のような仕組みは作らない。
- 部品と main の値のやりとりは 6.5（値はページが持ち、`v-model` で渡す）。

### 4.2 MainLayout のスロット

MainLayout は props を持たない。中身はすべてスロットに部品を置いて決める。

| スロット | 内容 |
| --- | --- |
| `header` | ヘッダーの部品（`MainHeader`）。省略すると props なしの `MainHeader`（タイトルは `route.meta.title`、戻るあり） |
| `default` | main 領域（スクロールする） |
| `footer` | フッターの部品（最大 5 個）。省略するとフッターを出さない |

`MainHeader` の props: `title`（省略時は `route.meta.title`）・`showBack`（既定 `true`。Home は `false`）・`showHelp`（既定 `true`。右上のヘルプボタン。押すとダイアログでその画面のヘルプを出す。中身は未定のため今は「準備中」だけ）・`loading`（`true` でヘッダー下に進捗バー。`callApi` の通信中も自動で出る）。スロット `actions` にヘッダー右側の操作を置ける。

### 4.3 書き方の例（ページ）

```vue
<!-- src/features/customer/pages/search/index.vue（抜粋） -->
<template>
  <MainLayout>
    <template #header>
      <MainHeader :loading="loading" />
    </template>

    <v-form ref="form" @submit.prevent="onSearch">
      …UI 部品（BaseAccordion・BaseTextField など）や業務の部品…
    </v-form>

    <template #footer>
      <FooterHome />
      <FooterAction icon="mdi-eraser" label="クリア" @click="onClear" />
      <FooterAction icon="mdi-magnify" label="検索" primary :loading="loading" @click="onSearch" />
    </template>
  </MainLayout>
</template>
```

```vue
<!-- src/layouts/MainLayout/MainLayout.vue（テンプレート） -->
<slot name="header"><MainHeader /></slot>
<v-main scrollable>
  <v-container class="pa-4"><slot /></v-container>
</v-main>
<MainFooter v-if="$slots.footer"><slot name="footer" /></MainFooter>
```

### 4.4 注意点

- 1 画面に `MainLayout` は 1 つだけ。画面の中でさらに `v-app-bar` を置かない。
- App 画面は全画面表示にしたいので `MainLayout` を使わず `v-main` だけで作ってよい（例外はこの 1 画面のみ）。
- ページ遷移アニメーションを付ける場合は `<router-view v-slot>` + `<v-fade-transition mode="out-in">` とし、新旧 2 画面のレイアウトが同時に存在しないようにする。

---

### 4.5 スマホサイズのレイアウト

当面は画面レイアウトの作成が目的なので、**スマホ縦画面（幅 360〜430px、基準は 390×844）** で作る。

- 開発中はブラウザの開発者ツールのデバイスモード（iPhone 14 / Pixel 7 相当）で確認する。
- PC のブラウザで普通に開いても崩れないよう、`App.vue` で全体の幅を最大 430px に固定して中央に表示する（この幅指定がアプリ全体で唯一の独自スタイル）。実装時に `v-app-bar` / `v-footer` もこの幅に収まることを確認する。
- レイアウトは 1 カラム前提。`v-row` / `v-col` は `cols="12"` を基本にし、横並びはボタン 2 つ程度まで。
- タップしやすさのため、ボタンは `block` か高さ `size="large"`、リストやカードは 1 項目 48px 以上を目安にする。
- Capacitor 化の際は、ステータスバー分の余白（safe-area）をその時点で対応する。

### 4.6 フッター（MainFooter と部品）

フッターは画面ごとに中身が違うが、**枠は `MainFooter` 1 つ**を全画面で使い、中身は **ページが `#footer` に部品を並べて決める**。

**見た目はアイコン主体・最大 5 個**

- フッターは**アイコン＋小さなラベルを均等幅で横に並べる**形に統一する。部品の種類が違っても見た目は同じ形。
- 並べるのは**最大 5 個**。6 個以上必要なときは、5 個目を `FooterSheet`（「その他」）にして残りをボトムシートに入れる。
- 画面の主な操作（検索、登録など）は `FooterAction` の `primary` でアイコンを強調色にし、1 画面に 1 つまでとする。
- テキストだけの横長ボタンはフッターに置かない（確定ボタンなどが必要な場合は main 側に置く）。

**フッターの部品**（1 つのフッターに混在してよい）

| 部品 | 押したとき | 主な props / イベント | 例 |
| --- | --- | --- | --- |
| `FooterHome` | ホーム（メニュー）へ遷移 | なし | ホーム |
| `FooterNav` | `to` の画面へ遷移 | `icon`・`label`・`to`・`disabled` | 一覧へ |
| `FooterAction` | `@click` でページの関数を呼ぶ | `icon`・`label`・`primary`・`loading`・`disabled`・`@click` | 検索、クリア、保存 |
| `FooterSheet` | 下からメニュー（ボトムシート）を開く | `icon`・`label`・`title`・`disabled`。中に `SheetItem` | 「その他」 |
| `SheetItem` | シートを閉じてから、`to` があれば遷移、なければ `@click` | `label`・`icon`・`to`・`@click` | 来店履歴を見る |

画面遷移は `FooterNav`（フッターに直接）か、`FooterSheet` の中の `SheetItem`（`to` 付き）のどちらでも書ける。

```vue
<!-- 顧客詳細（表示モード）のフッター。モードで中身を入れ替えるときは v-if / v-else の #footer を 2 つ書く -->
<template #footer>
  <FooterHome />
  <FooterNav icon="mdi-format-list-bulleted" label="一覧" :to="{ name: 'customer-list' }" />
  <FooterAction icon="mdi-pencil" label="編集" primary :disabled="!view" @click="onEdit" />
  <FooterAction icon="mdi-phone" label="電話" :disabled="noPhone" @click="onCall" />
  <FooterSheet icon="mdi-dots-horizontal" label="その他" title="操作を選択">
    <SheetItem icon="mdi-history" label="来店履歴を見る" @click="onNotReady" />
    <SheetItem icon="mdi-map-marker" label="地図で見る" @click="onNotReady" />
    <SheetItem icon="mdi-magnify" label="検索へ" :to="{ name: 'customer-search' }" />
  </FooterSheet>
</template>
```

- 押せるかどうか・処理中かどうかは、`useXxxPage()` が返す値（`isDirty`・`saving` など）を props に渡す。
- 部品は `layouts/MainLayout/` にある。ページで使う部品だけを import する。

---

## 5. ページと画面ロジック（composable）の分離規約

### 5.1 方式

**ページ（`pages/<画面>/index.vue`）はテンプレートと「つなぎ」だけ、ロジックはすべて `composables/useXxxPage.ts` に書く。**

```
features/customer/
├─ pages/search/index.vue                  … ページ（テンプレート＋ useCustomerSearchPage() の呼び出し）
└─ composables/useCustomerSearchPage.ts    … 画面ロジック
```

- `useXxxPage.ts` は `useXxxPage()` を 1 つ export し、テンプレートで使う値・関数を返す（ページ 1 つにつき 1 つ）。ページだけで使う定数（検索条件のグループ定義など）も同じファイルに置いてよい。
- 画面ロジックが大きくなったら、まとまりごとに `composables/` に別の `useXxx.ts` を切り出し、`useXxxPage()` から呼ぶ（例: `features/scan/composables/useScanDevice.ts`）。
- `.vue` の `<script setup>` には以下だけを書く:
  1. `defineProps` / `defineEmits` / `defineModel`（SFC 専用マクロのため `.ts` に移せない）
  2. `useXxxPage(props)` の呼び出しと分割代入
- `<style>` は原則書かない。
- 業務の部品（`features/<業務>/components/`）は値もロジックも持たないので、ふつうは composable がいらない（6.5）。全業務共通の UI 部品（`components/ui/`）でロジックがあるもの（`BaseButton`・`CardList` など）は、部品と同名の `.ts` に書く（8.4）。

> 別案として `<script lang="ts" src="./Xxx.ts">` で `defineComponent` を丸ごと外出しする方法もあるが、`<script setup>` が使えず型推論・記述量の面で不利なため採用しない。

### 5.2 useXxxPage の書き方（順序を統一）

```ts
export function useXxxPage(props?: Props) {
  // 1. 依存（router, store, 外部 composable）
  // 2. 状態（ref / reactive）
  // 3. 算出（computed）
  // 4. 関数（イベントハンドラ。名前は on〜 / 動詞）
  // 5. ライフサイクル（onMounted 等）
  // 6. return（テンプレートで使うものだけ）
}
```

- テンプレートから使わない内部関数は `return` しない。
- `useXxxPage.ts` は Vue と vue-router / pinia 以外の UI 依存を持たない → 単体テスト（Vitest）しやすい。

---

### 5.3 画面の型（画面用入力インターフェース／画面表示用データインターフェース）

> **今は PoC（2.2）**: 顧客業務は見本データ（`sampleData.ts`）とページのモデル（6.6）で作っていて、この節のストア・業務 API・Input / View は使っていない。この節はデータ層を分けた後の形。

画面で扱うデータは、**入力か表示か**で型を分ける。どちらも `features/<業務>/types.ts` に置く。

| 種類 | 名前 | 用途 | 例 |
| --- | --- | --- | --- |
| 画面用入力インターフェース | `<業務><画面>Input` | 画面の入力項目（`v-model` で結び付けるもの） | `CustomerSearchInput`（検索条件）、`CustomerEditInput`（編集） |
| 画面表示用データインターフェース | `<業務><画面/単位>View` | 画面に表示するデータ | `CustomerListItemView`（一覧カード 1 件）、`CustomerDetailView`（詳細） |

**画面用入力インターフェース（Input）のルール**

- 入力項目と 1 対 1。項目はすべて必須（`?` を付けない）にし、未入力は文字列なら `''`、選択系なら `null` で表す。
- 初期値は `create<型名>()` 関数で作る（クリアやストアの `reset()` でも使う）。

**画面表示用データインターフェース（View）のルール**

- 画面にそのまま出せる形にする。日付・金額・区分名などの整形、未設定時の `'-'` は **View に変換する時点（`useXxxPage()` の `computed`、または業務の `converters.ts`）で済ませ**、テンプレートでは整形しない。
- 画面から書き換えないので `readonly` を付ける。
- 一覧カード（`CardList`）の `items` と表示項目定義（`CardField<T>`）の `T` には View を使う。

**変換の場所**（ユーザー判断 2026-12-22）

```
画面（Input） ──ページロジック（useXxxPage）で変換──▶ 通信用の型（Params）──▶ 業務 API
画面（View）  ◀──ページロジック（useXxxPage）で変換── レスポンス用ストア（Response / Dto のまま）◀── 業務 API
```

- 変換は**各ページの画面ロジック（`useXxxPage()`）** で行う。業務 API は変換せず、通信用の型のまま返す。レスポンス用ストアにもレスポンスを通信用の型のまま置く（6.2）。
- 表示用の変換は `computed` で書く（ストアの値が変われば表示も変わる）。リクエストの組み立て（Input → Params）は、通信する関数の中で行う。
- 同じ業務の複数の画面で同じ変換を使うとき（一覧カードと詳細で同じ整形など）は、業務の **`features/<業務>/converters.ts`** に関数を置いてページから呼ぶ（純粋な関数だけ。通信・ストアは触らない）。別の業務と共有したい変換は `shared/` に置く。
- 画面ロジック・ストア・`converters.ts` が通信用の型を使うときは `import type` で型だけを読む。通信用メソッド（関数）を import してよいのは業務 API だけ（13.2）。
- 通信用の型（`Dto` / `Params`）を直接 `v-model` に結び付けない（入力は Input、表示は View）。

```ts
// src/features/customer/types.ts

/** 画面用入力インターフェース: 顧客検索画面の入力項目 */
export interface CustomerSearchInput {
  code: string               // 顧客コード（読み取り画面から入力できる）
  name: string
  kana: string
  area: string | null
  activeOnly: boolean
  lastVisitFrom: string      // 詳細条件
  lastVisitTo: string
  staff: string | null
}

export const createCustomerSearchInput = (): CustomerSearchInput => ({
  code: '',
  name: '',
  kana: '',
  area: null,
  activeOnly: false,
  lastVisitFrom: '',
  lastVisitTo: '',
  staff: null,
})

/** 画面表示用データインターフェース: 顧客一覧のカード 1 件 */
export interface CustomerListItemView {
  readonly id: string
  readonly name: string
  readonly kana: string
  readonly area: string
  readonly phone: string       // 未設定は '-'
  readonly lastVisit: string   // 'YYYY/MM/DD'、未設定は '-'
}

/** 画面表示用データインターフェース: 顧客詳細 */
export interface CustomerDetailView {
  readonly id: string
  readonly name: string
  readonly kana: string
  readonly address: string
  readonly phone: string
  readonly statusLabel: string // 区分コードではなく表示名（例: '取引中'）
  // 以下は編集モードで入力欄の初期値に使う値（11 章）
  readonly statusCode: string | null
  readonly nextVisitDateRaw: string   // 'YYYY-MM-DD'、未設定は ''
  readonly memo: string
  readonly notify: boolean
}
```

## 6. 状態管理とロジックの置き場所

### 6.1 役割分担（誰が何を持つか）

| 層 | 持つもの・やること | やらないこと |
| --- | --- | --- |
| **レスポンス用ストア**（`features/<業務>/responseStore.ts`） | 業務 API の結果（レスポンス）を通信用の型のまま置くだけ。state ＋ getter／setter ＋ `reset()` | 通信、入力チェック、活性判定、型変換などのロジック。UI の状態 |
| **UI 用ストア**（`features/<業務>/uiStore.ts`） | 画面をまたいで残す UI の状態（検索条件の Input・アコーディオンの開閉・検索済みか など）。state ＋ getter／setter ＋ `reset()` | 同上。レスポンス |
| **画面ロジック**（`useXxxPage()`、親） | 入力チェック、活性／表示の条件、画面遷移、業務 API の呼び出しと結果のストアへのセット、**Input → リクエスト・ストアのレスポンス → ページのモデル／View の変換**（共通の変換は `converters.ts`） | 通信用メソッドの直接呼び出し |
| **業務 API**（`features/<業務>/api.ts`） | 通信用メソッドを `callApi` で包んで呼ぶ、1 つの操作で複数の API を呼ぶときのまとめ。戻り値は通信用の型のまま | 型の変換、画面の状態やストアの操作 |
| **子コンポーネント**（`Base〜`、`CardList`、業務の部品） | 親から `v-model`・props で受けて表示・入力する。操作だけ `emit` で知らせる（6.5） | 状態やロジックを持つこと |

「変わったロジック」は必ず画面ロジックか業務ロジックに書き、ストアと子コンポーネントには書かない。

### 6.2 ストアはデータ置き場（レスポンス用と UI 用に分ける）

> **今は PoC（2.2）**: 顧客業務は見本データ（`sampleData.ts`）とページのモデル（6.6）で作っていて、この節のストア・業務 API・Input / View は使っていない。この節はデータ層を分けた後の形。

- 業務ごとに **2 つのストア**を作る（ユーザー判断 2026-12-22）。どちらも Setup Store 形式で、**中身は getter / setter と `reset()` だけ**（ユーザー判断 2026-12-21）。通信・変換・判定は入れない。

| ストア | ファイル・名前 | 持つもの |
| --- | --- | --- |
| **レスポンス用** | `features/<業務>/responseStore.ts`・`use<業務>ResponseStore` | 業務 API の結果を**通信用の型のまま**: 検索結果・詳細・選択肢（マスタ） |
| **UI 用** | `features/<業務>/uiStore.ts`・`use<業務>UiStore` | **画面をまたいで残す UI の状態**: 検索条件（Input）・アコーディオンの開閉・検索済みか・選んでいるタブ など |

- 分ける理由: 「サーバーから来たデータ」と「利用者が画面で操作した状態」を混ぜない。レスポンスは API の型のまま 1 か所にあり、各ページが `computed` で自分のモデル・View に変換する（5.3）。UI の状態は画面の型（Input など）で持ち、`v-model` に直接使う（6.3）。
  → 一覧から検索に戻っても条件が残り（UI 用）、詳細から一覧に戻っても再検索しない（レスポンス用）。
- 一覧 → 詳細は、選んだ ID を URL（`/customer/:id`）で渡す。詳細画面はその ID で取得し、レスポンスをレスポンス用ストアに置く（「選択中」をストアで受け渡ししない）。
- getter はそのまま読むだけ（加工が要るなら画面ロジックの `computed` で）。setter は値を入れるだけの `setXxx()`。
- `reset()` は全項目を初期値に戻す。初期値は `createXxxInput()` など型ファイルの初期値関数を使う。別の業務へ移るときは 2 つとも reset する（6.4）。
- 画面の中だけで使う一時的な状態（ダイアログの開閉、詳細の編集中の値など）はどちらのストアにも入れず、画面ロジック（`useXxxPage()`）の `ref` で持つ。
- どちらに置くか迷ったら: サーバーから取ったものはレスポンス用、利用者の操作で変わり別の画面から戻っても残したいものは UI 用、その画面を離れたら要らないものは `ref`。

```ts
// src/features/customer/responseStore.ts（レスポンス用）
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CustomerDto } from '@/api/client/model'

export const useCustomerResponseStore = defineStore('customer-response', () => {
  const listItems = ref<CustomerDto[]>([])                                  // 検索結果（レスポンスのまま）
  const detail = ref<CustomerDto | null>(null)                              // 表示中の詳細（レスポンスのまま）

  function setListItems(items: CustomerDto[]) { listItems.value = items }
  function setDetail(dto: CustomerDto | null) { detail.value = dto }
  function reset() { listItems.value = []; detail.value = null }            // 別機能へ移るときに呼ぶ（6.4）

  return { listItems, detail, setListItems, setDetail, reset }
})
```

```ts
// src/features/customer/uiStore.ts（UI 用）
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createCustomerSearchInput, type CustomerSearchInput } from './types'

export const useCustomerUiStore = defineStore('customer-ui', () => {
  const searchInput = ref<CustomerSearchInput>(createCustomerSearchInput())   // 検索条件（v-model で直接使う）
  const openGroups = ref<string[]>(['basic'])                               // 検索条件のアコーディオン
  const searched = ref(false)                                               // 検索済みか（未検索と 0 件を区別する）

  function setSearched(value: boolean) { searched.value = value }
  function clearSearchInput() { searchInput.value = createCustomerSearchInput() }
  function reset() {                                                        // 別機能へ移るときに呼ぶ（6.4）
    searchInput.value = createCustomerSearchInput()
    openGroups.value = ['basic']
    searched.value = false
  }

  return { searchInput, openGroups, searched, setSearched, clearSearchInput, reset }
})
```

### 6.3 入力条件はストアの Input をそのまま v-model に使う

UI 用ストアに保持する入力条件は、**画面側で別の model を作らない**。`storeToRefs()` で UI 用ストアの Input を取り出し、そのまま `v-model` に結び付ける（入力した瞬間にストアへ入る）。

```ts
// 画面ロジック（useXxxPage）（親）
const ui = useCustomerUiStore()
const { searchInput } = storeToRefs(ui)             // これが入力欄の model
```

```vue
<BaseTextField v-model="searchInput.name" label="氏名" />
```

- 画面側に model のコピーを作ると「どちらが最新か」の同期処理が要るため作らない。
- 「入力をキャンセルしたら元に戻す」必要がある入力（詳細の編集など）だけは、画面の `ref` に作業用コピーを持ち、確定したときにストア（または業務ロジック）へ渡す（11 章）。

### 6.4 別機能へ移るときのクリア

業務（機能）を離れるときに、その業務のストア（レスポンス用・UI 用の両方）を `reset()` する。

- 各ルートの `meta.feature` に業務名を書く（`'customer'` など）。読み取り・紐づけなどの共通画面は `meta.common: true` とし、業務を離れたとは見なさない。
- 業務側は `registerFeatureReset('customer', () => { useCustomerResponseStore().reset(); useCustomerUiStore().reset() })` を登録しておく（`features/<業務>/index.ts`）。
- `router.beforeEach` で「移動前の業務」と「移動先の業務」が違えば、移動前の業務の reset を呼ぶ（共通画面への移動・共通画面からの戻りは除く）。
- これで「Home に戻って別の業務を開いたら前の条件が消えている」「顧客業務の中で検索⇔一覧⇔詳細を行き来しても条件は残る」の両方を満たす。

```ts
// src/router/featureReset.ts（イメージ）
const resets = new Map<string, () => void>()
export function registerFeatureReset(feature: string, reset: () => void) { resets.set(feature, reset) }

router.beforeEach((to, from) => {
  if (to.meta.common || from.meta.common) return
  const prev = from.meta.feature as string | undefined
  if (prev && prev !== to.meta.feature) resets.get(prev)?.()
})
```

### 6.5 親子コンポーネントの受け渡し（ページと部品）

- **値はページ（画面ロジック `useXxxPage()`）が持つ**。ページの値は 1 つのモデル（6.6）にまとめ、活性条件も親が管理する（データ層を分けた後、読み込んだデータはレスポンス用ストアにあり、ページが `computed` でモデル・View にして部品に渡す）。
- **子・孫の値も親の `v-model` で管理する**。部品の階層は 2 段（ページ → 業務の部品 → UI 部品）までを目安にする（孫へは業務の部品が同じ値を `v-model` でそのまま渡すだけ。それ以上深くすると、途中の部品すべてに同じ v-model を書くことになる）。
- 部品（`features/<業務>/components/` の業務の部品、`components/ui/` の UI 部品）には、親の値を **`v-model`（部品側は `defineModel`）** で渡し、部品の中で値を設定してもらう。部品は props を直接書き換えない（`defineModel` 経由で親の値が変わる）。
- 部品は自分で値・判定ロジックを持たない。活性／表示の条件は親の `computed` で作って props で渡す。子の中で「この条件なら無効」のような判定をしない。
- **値の変化は `v-model` で親に返るので、emit はいらない**。値の変化に反応する処理（入力したら別の項目を消す等）は `useXxxPage()` の `watch` に書く。
- **emit は「押した」などの操作を知らせるときだけ**使う（カードを押した＝`@select`、行の削除ボタン＝`@remove` など）。検索・保存などの主な操作はフッターの部品（`FooterAction` の `@click`）から `useXxxPage()` の関数を直接呼ぶので、emit はさらに少ない。
- **選択から画面遷移するとき**:
  - 押したらすぐ遷移する（一覧カード → 詳細など）: 部品は emit（`@select`）で知らせ、`useXxxPage()` の関数で `router.push` する。`v-model` の値を `watch` して遷移させない（同じ項目を押し直しても値が変わらず動かない、値が残っていたりコードで値を入れたりしただけで遷移してしまうため）。
  - 選んでからフッターの「確定」などで進む: 選択は `v-model` でページが持ち、確定の関数でその値を見て遷移する。

```vue
<!-- 親（ページ）: モデル 1 つを持ち、その一部を子へ v-model で渡す（features/customer/pages/search/index.vue） -->
<CustomerConditionForm v-model="model.condition" v-model:open-groups="model.openGroups" :areas="areas" :staffs="staffs" @scan="onScanCode" />

<!-- 押したらすぐ遷移: 操作だけ emit で受け取り、useXxxPage の関数で遷移する -->
<CardList :items="model.rows" :fields="model.fields" item-key="id" @select="onSelect" />
```

```vue
<!-- 子（features/customer/components/CustomerConditionForm.vue）: defineModel で受け、項目ごとに孫（Base〜）へ v-model -->
<script setup lang="ts">
/** v-model: 検索条件（ページのモデルの condition） */
const condition = defineModel<CustomerCondition>({ required: true })
</script>
<template>
  <BaseTextField v-model="condition.name" label="氏名" />
</template>
```

活性条件など判定が要るときは、親の `computed` で作って props で渡す（`:disabled="fieldState.staff.disabled"` など）。子の中で判定しない。

### 6.6 ページのモデル（ページごとに型を 1 つ）

ユーザーと決めた形（2026-12-21）: 「v-model まるごとではなく、ページ間のインターフェース（型）を作ってやり取りさせる」。

- **ページの中**: ページごとに、そのページが持つ値をすべてまとめたモデル型を 1 つ作る（`<業務><画面>Model`。例 `CustomerSearchModel`・`CustomerListModel`・`CustomerDetailModel`）。`useXxxPage()` はモデルを 1 つの `ref`（または `computed`）で持って返し、ページはその一部を子へ v-model で渡す。子・孫は自分の型を持たない。
- **ページの間**: 渡すものだけの小さな型にする。検索 → 一覧は検索条件（`CustomerCondition`）を URL のクエリで、一覧 → 詳細は ID を URL で渡す（`condition.ts` の `conditionToQuery` / `conditionFromQuery`）。
- **共通の型**: 業務の `types.ts` に 1 回だけ書き（`Customer`・`CustomerCondition`）、各ページのモデルが中に含める（検索モデルの `condition` と一覧モデルの `condition` は同じ型）。
- 汎用の型（どの業務の検索画面にも使える `SearchPageModel<T>` など）は作らない。業務ごとにモデルの中身（表示項目・選択肢・モード）だけを変える（ユーザーの「おすすめで」に沿って決めた）。

```ts
// features/customer/types.ts（抜粋）
export interface CustomerSearchModel { condition: CustomerCondition; openGroups: string[] }
export interface CustomerListModel { condition: CustomerCondition; rows: Customer[]; fields: CardField<Customer>[] }
export interface CustomerDetailModel { customer: Customer | undefined; input: Customer | null }
```

---

## 7. 命名規約

| 対象 | 規約 | 例 |
| --- | --- | --- |
| ページ | `features/<業務>/pages/<画面>/index.vue`（画面が 1 つなら `pages/index.vue`） | `features/customer/pages/search/index.vue` |
| 画面ロジック（composable） | `use` + 業務 + 画面 + `Page`（`composables/` に置く） | `useCustomerSearchPage.ts` |
| 業務の部品 | PascalCase、業務名で始める（`features/<業務>/components/`） | `CustomerDetailItem.vue` |
| レイアウト | PascalCase + `Layout` | `MainLayout.vue` |
| Vuetify ラッパー | `Base` + 役割（`components/ui/`） | `BaseButton.vue`, `BaseSelect.vue` |
| 共通部品 | PascalCase、2 語以上（`components/ui/`） | `CardList.vue` |
| 共通 composable | `use` + 機能（`shared/<機能>/`） | `useNotify.ts` |
| ストア | レスポンス用 `use<業務>ResponseStore`（`responseStore.ts`、id `'<業務>-response'`）／ UI 用 `use<業務>UiStore`（`uiStore.ts`、id `'<業務>-ui'`） | `useCustomerResponseStore` / `'customer-response'` |
| ルート name | `<業務>-<画面種別>`（kebab-case） | `customer-search` |
| URL | 業務名は kebab-case 英小文字 | `/customer/search` |
| ページのモデル | `<業務><画面>Model`（`features/<業務>/types.ts`。6.6） | `CustomerSearchModel`, `CustomerDetailModel` |
| 画面用入力インターフェース（データ層を分けた後） | `<業務><画面>Input`、初期値は `create<型名>()` | `CustomerSearchInput` |
| 画面表示用データインターフェース | `<業務><画面/単位>View` | `CustomerListItemView`, `CustomerDetailView` |
| 通信用の型 | `XxxDto` / `XxxParams` / `XxxResponse`（`api/client/model.ts`） | `CustomerDto` |
| イベントハンドラ | `on` + 動作 | `onSearch`, `onRowClick` |
| フォルダ | kebab-case | `features/order-entry/` |

---

## 8. UI 部品（Vuetify のラッパーコンポーネント）

### 8.1 方針

画面に置く UI 部品（ボタン、トグル、プルダウン、入力欄など）は、**Vuetify 部品を 1 対 1 でラップした共通部品 `Base〜` を使う**。画面から `v-btn` `v-select` などを直接使わない。

狙い:

- 見た目（色・variant・density・サイズ）をラッパーの中で決めるので、全画面で揃い、変更も 1 か所で済む。
- 「主ボタン／副ボタン／危険ボタン」のように**業務の言葉で使い分けられる props** を用意できる。
- Vuetify の将来のバージョンアップ（4 系など）の影響をラッパー内に閉じ込められる。

### 8.2 ラッパー一覧（初版）

| 部品 | ラップ元 | 独自 props（例） | 用途 |
| --- | --- | --- | --- |
| `BaseButton` | `v-btn` | `kind: 'primary' \| 'secondary' \| 'danger'` | ボタン全般 |
| `BaseIconButton` | `v-btn`（icon） | `icon` | ヘッダーの戻る・アクション |
| `BaseSwitch` | `v-switch` | `label` | ON/OFF トグル |
| `BaseButtonToggle` | `v-btn-toggle` | `options` | 2〜4 択の切り替え |
| `BaseCheckbox` | `v-checkbox` | `label` | チェックボックス |
| `BaseRadioGroup` | `v-radio-group` + `v-radio` | `options` | 単一選択（選択肢が少ない） |
| `BaseSelect` | `v-select` | `options`, `clearable` | プルダウン |
| `BaseAutocomplete` | `v-autocomplete` | `options` | 入力補完付きプルダウン（選択肢が多い） |
| `BaseTextField` | `v-text-field` | `label`, `rules` | 1 行入力 |
| `BaseTextarea` | `v-textarea` | `label` | 複数行入力 |
| `BaseAccordion` | `v-expansion-panels` | `v-model`（開いているパネル） | 検索条件のグループの入れ物（9.1） |
| `BaseAccordionPanel` | `v-expansion-panel` | `title`, `value`, `filledCount` | 検索条件の 1 グループ。閉じていても入力済みの件数を見出しに出す |
| `BaseConfirmDialog` | `v-dialog` + `v-card` | `title`, `message` | 確認ダイアログ |
| `BaseSnackbar` | `v-snackbar` | `type: 'success' \| 'error'` | 通知 |

日付入力など、必要になった部品はその時点で `Base〜` を追加する。

### 8.3 直接使ってよい Vuetify 部品

ラップしなくてよいのは**レイアウト・構造用**の部品だけ:
`v-container` `v-row` `v-col` `v-spacer` `v-divider` `v-form` `v-main` `v-card`（表示枠として）`v-list` / `v-list-item`（表示用）`v-alert` `v-progress-linear` `v-icon`

`MainLayout` と `CardList` の内部では Vuetify 部品を直接使ってよい（これら自体が共通部品のため）。

### 8.4 ラッパーの作り方

- `v-model` は `defineModel()` で受ける。
- 見た目の固定値（`variant`, `density`, `color`, `size` 等）はラッパー内で指定する。
- 独自 props 以外の属性（`label`, `rules`, `disabled`, `loading`, イベントなど）は `$attrs` でそのまま Vuetify 部品に渡す（`inheritAttrs` は既定のまま）。
- スロットも全部そのまま渡す。
- ラッパーにロジック（`kind` → 色の変換など）がある場合は部品と同名の `.ts`（`BaseButton.ts` の `useBaseButton()`）に書く（共通 UI 部品だけの決まり。ページのロジックは `composables/`）。ただ渡すだけのラッパーは `.vue` のみでよい。

```vue
<!-- src/components/ui/BaseButton.vue -->
<script setup lang="ts">
import { useBaseButton, type BaseButtonProps } from './BaseButton'

const props = withDefaults(defineProps<BaseButtonProps>(), { kind: 'primary', block: false })
const { color, variant } = useBaseButton(props)
</script>

<template>
  <v-btn :color="color" :variant="variant" :block="block" size="large">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-btn>
</template>
```

```ts
// src/components/ui/BaseButton.ts
import { computed } from 'vue'

export interface BaseButtonProps {
  kind?: 'primary' | 'secondary' | 'danger'
  block?: boolean
}

export function useBaseButton(props: BaseButtonProps) {
  const color = computed(() => (props.kind === 'danger' ? 'error' : 'primary'))
  const variant = computed(() => (props.kind === 'secondary' ? 'outlined' : 'flat'))
  return { color, variant }
}
```

```vue
<!-- src/components/ui/BaseSelect.vue -->
<script setup lang="ts" generic="T">
defineProps<{ options: { title: string; value: T }[] }>()
const model = defineModel<T | null>()
</script>

<template>
  <v-select v-model="model" :items="options" item-title="title" item-value="value" variant="outlined" density="comfortable">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </v-select>
</template>
```

### 8.5 画面ごとの部品の使い分け

| 画面 | main | footer |
| --- | --- | --- |
| App（最初の画面） | アプリ名・ロゴ、`BaseButton`「開始」 | なし |
| Home（メニュー） | `v-list` + `v-list-item`（アイコン付き）または `v-card` のタイル | なし |
| 検索 | `v-form` + 条件グループごとの `BaseAccordionPanel`（9.1）+ `BaseTextField` / `BaseSelect` / `BaseSwitch` 等 | `MainFooter`: ホーム（nav）、クリア・検索（action、検索を強調） |
| 画面の型 | 入力項目は**画面用入力インターフェース `XxxInput`**、表示データは**画面表示用データインターフェース `XxxView`**。通信用の型（ストアのレスポンス）との変換はページロジック（`useXxxPage()`）か業務の `converters.ts` で行う（5.3） |
| 一覧 | 共通部品 `CardList`（`v-card` を縦に並べる。件数は一覧の上に表示。10 章） | `MainFooter`: ホーム、検索へ（nav） |
| 詳細（表示モード） | `v-card` + `v-list`（項目名: 値） | `MainFooter`: ホーム・一覧（nav）、編集（action、強調）、その他（sheet） |
| 詳細（編集モード） | 変更できる項目だけ `Base〜` の入力欄に切り替え。11 章 | `MainFooter`: キャンセル・元に戻す・保存（action、保存を強調） |
| 読み取り | モード切替（`BaseButtonToggle`）、読み取り結果の一覧（`v-list`、読み取るたびに追加）。12 章 | `MainFooter`: キャンセル・読み取り（強調、RFID は開始／停止）・確定 または 紐づけへ（action） |
| 紐づけ | ○○ID の入力（`BaseTextField`＋読み取りアイコン）、確認結果、紐づける値の一覧。12.7 | `MainFooter`: キャンセル・読み取りに戻る・登録（強調） |
| 共通 | 確認は `BaseConfirmDialog`、通知は `BaseSnackbar`、読み込み中は `MainLayout` の `loading` | |

- 入力チェックは Vuetify の `rules` で書き、ルール関数は `shared/rules.ts` に集約する。

---

## 9. サンプル雛形（顧客業務の検索画面）

> **今は PoC（2.2）**: 顧客業務は見本データ（`sampleData.ts`）とページのモデル（6.6）で作っていて、この節のストア・業務 API・Input / View は使っていない。この節はデータ層を分けた後の形。

### 9.1 検索条件のグループ化（アコーディオン）

検索条件は**一定数ごとのグループに分け、グループ単位でアコーディオン（`BaseAccordion` / `BaseAccordionPanel`）で開閉できる**ようにする。スマホの縦画面で条件が長くなりすぎないようにするため。

- 1 グループは**4 項目まで**を目安にする。4 項目以下の検索画面はグループ化しない（アコーディオンを出さない）。
- 最初のグループ（よく使う条件）は**初期状態で開く**。2 つ目以降は閉じておく。複数のグループを同時に開いてよい。
- 閉じているグループに入力済みの条件があるときは、見出しに「**2 件入力中**」のように件数を出す（隠れた条件で絞り込まれていることに気づけるように）。
- どのグループを開いているかは UI 用ストアに持ち、一覧から戻ってきたときも同じ開閉状態にする。
- 「クリア」は閉じているグループも含めて全条件を消す。
- 閉じたグループの入力欄も入力チェックの対象にする（`eager` を付けて描画しておく）。チェックで NG があったら、そのグループを開いて知らせる。

グループの定義は画面ロジック（`useXxxPage()`）に配列で書き、どの項目がどのグループかを 1 か所で分かるようにする。

```ts
// src/features/customer/composables/useCustomerSearchPage.ts（抜粋）
import type { CustomerSearchInput } from '../types'

/** 検索条件のグループ定義（4 項目まで／グループ） */
export const conditionGroups = [
  { value: 'basic', title: '基本条件', keys: ['code', 'name', 'kana', 'area'] },
  { value: 'detail', title: '詳細条件', keys: ['activeOnly', 'lastVisitFrom', 'lastVisitTo', 'staff'] },
] as const satisfies readonly { value: string; title: string; keys: readonly (keyof CustomerSearchInput)[] }[]

// 開いているグループ（UI 用ストアに持つ。初期値は最初のグループだけ）
const { openGroups } = storeToRefs(ui)             // UI 用ストアの state（初期値 ['basic']）

// グループごとの入力済み件数（閉じた見出しに出す）
const filledCounts = computed(() =>
  Object.fromEntries(conditionGroups.map((g) => [g.value, g.keys.filter((k) => isFilled(condition.value[k])).length])),
)
```

---


```vue
<!-- src/features/customer/pages/search/index.vue -->
<script setup lang="ts">
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import BaseAccordion from '@/components/ui/BaseAccordion.vue'
import BaseAccordionPanel from '@/components/ui/BaseAccordionPanel.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import { useCustomerSearchPage } from '../../composables/useCustomerSearchPage'

const { form, condition, areas, staffs, rules, openGroups, filledCounts, onClear, onSearch, onScanCode, loading } =
  useCustomerSearchPage()
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :loading="loading" />
    </template>

    <v-form ref="form" @submit.prevent="onSearch">
      <BaseAccordion v-model="openGroups" multiple>
        <BaseAccordionPanel value="basic" title="基本条件" :filled-count="filledCounts.basic">
          <BaseTextField v-model="condition.code" label="顧客コード"
            append-inner-icon="mdi-barcode-scan" @click:append-inner="onScanCode" />
          <BaseTextField v-model="condition.name" label="氏名" :rules="[rules.maxLength(50)]" />
          <BaseTextField v-model="condition.kana" label="カナ" />
          <BaseSelect v-model="condition.area" label="地域" :options="areas" clearable />
        </BaseAccordionPanel>
        <BaseAccordionPanel value="detail" title="詳細条件" :filled-count="filledCounts.detail">
          <BaseSwitch v-model="condition.activeOnly" label="取引中のみ" />
          <BaseTextField v-model="condition.lastVisitFrom" label="最終来店日（から）" />
          <BaseTextField v-model="condition.lastVisitTo" label="最終来店日（まで）" />
          <BaseSelect v-model="condition.staff" label="担当者" :options="staffs" clearable />
        </BaseAccordionPanel>
      </BaseAccordion>
    </v-form>

    <template #footer>
      <FooterHome />
      <FooterAction icon="mdi-eraser" label="クリア" @click="onClear" />
      <FooterAction icon="mdi-magnify" label="検索" primary :loading="loading" @click="onSearch" />
    </template>
  </MainLayout>
</template>
```

```ts
// src/features/customer/composables/useCustomerSearchPage.ts
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import type { GetCustomersParams } from '@/api/client/model'
import { useCustomerResponseStore } from '../responseStore'
import { useCustomerUiStore } from '../uiStore'
import { searchCustomers } from '../api'
import type { CustomerSearchInput } from '../types'
import { rules } from '@/shared/rules'

/** 検索条件 → リクエストの変換（この画面だけで使うので画面ロジックに置く。5.3） */
function toCustomersParams(cond: CustomerSearchInput): GetCustomersParams {
  return {
    name: cond.name || undefined,
    kana: cond.kana || undefined,
    area: cond.area ?? undefined,
    activeOnly: cond.activeOnly,
  }
}

export function useCustomerSearchPage() {
  // 1. 依存
  const router = useRouter()
  const responses = useCustomerResponseStore()
  const ui = useCustomerUiStore()
  const { searchInput: condition, openGroups } = storeToRefs(ui)      // 入力条件は UI 用ストアの Input をそのまま使う
  const loading = ref(false)

  // 2. 状態
  const form = ref<VForm>()
  const areas = ['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州'].map((a) => ({ title: a, value: a }))

  // 4. 関数
  function onClear() {
    ui.clearSearchInput()
  }

  async function onSearch() {
    const { valid } = (await form.value?.validate()) ?? { valid: false }   // 入力チェックは画面ロジック
    if (!valid) return
    loading.value = true
    const result = await searchCustomers(toCustomersParams(condition.value)) // Input → リクエストの変換は画面ロジック
    loading.value = false
    if (!result.ok) return
    responses.setListItems(result.data.items)                               // レスポンスのままレスポンス用ストアにセット
    ui.setSearched(true)
    router.push({ name: 'customer-list' })
  }

  // 6. return（フッターの部品から呼ぶ関数も返す）
  return { form, condition, openGroups, areas, rules, onClear, onSearch, loading }
}
```

一覧・詳細も同じ形（`pages/<画面>/index.vue` は `MainLayout` でラップ＋`useXxxPage()` 呼び出し、ロジックは `composables/useXxxPage.ts`）で作る。一覧は 10 章、詳細は 11 章、読み取りは 12 章、通信は 13 章を参照。

---

## 10. 一覧画面（カード型）

> **今は PoC（2.2）**: 顧客業務は見本データ（`sampleData.ts`）とページのモデル（6.6）で作っていて、この節のストア・業務 API・Input / View は使っていない。この節はデータ層を分けた後の形。

一覧は全業務で共通部品 `CardList` を使う。**どの項目をカードに出すかは画面ごとの定義配列で指定**し、カードを押すと詳細画面へ遷移する。

### 10.1 表示項目の定義

```ts
// src/components/ui/CardList.ts（型の部分）
export interface CardField<T> {
  key: keyof T & string          // 表示する項目
  label: string                  // 項目名
  format?: (value: T[keyof T], item: T) => string  // 表示形式（日付・金額など）
  role?: 'title' | 'subtitle'    // カードの見出しに使う項目（省略時は本文に「項目名: 値」で表示）
}
```

```ts
// src/features/customer/listFields.ts
import type { CardField } from '@/components/ui/CardList'
import type { CustomerListItemView } from '../types'

export const customerListFields: CardField<CustomerListItemView>[] = [
  { key: 'name', label: '氏名', role: 'title' },
  { key: 'kana', label: 'カナ', role: 'subtitle' },
  { key: 'area', label: '地域' },
  { key: 'phone', label: '電話番号' },
  { key: 'lastVisit', label: '最終来店日' },   // 表示用の整形は View への変換時に済ませる
]
```

項目を増減・並べ替えしたいときは、この配列だけを変える。

### 10.2 CardList の見た目

```
┌──────────────────────────┐
│ 山田 太郎            ＞ │  ← role: 'title'
│ ヤマダ タロウ            │  ← role: 'subtitle'
│ 地域      関東           │  ← それ以外は「項目名  値」の行
│ 電話番号  03-xxxx-xxxx   │
└──────────────────────────┘
```

- `v-card`（`link` 指定でタップ時の波紋あり）＋ `v-card-title` / `v-card-subtitle` / `v-card-text`。
- 一覧の上に件数（「12 件」）を表示する（`showCount`、既定 `true`）。
- 0 件のときは「該当するデータがありません」を `v-alert` で表示。
- 件数が多い場合は `v-infinite-scroll` で追加読み込みに対応できる形にしておく（初版は全件表示）。

### 10.3 CardList の props / emits

| 種別 | 名前 | 内容 |
| --- | --- | --- |
| props | `items` | 表示するデータ配列 |
| props | `fields` | 表示項目の定義（10.1） |
| props | `itemKey` | 1 件を識別する項目名（例 `'id'`） |
| props | `showCount` | 一覧の上に件数を表示するか（既定 `true`） |
| emits | `select` | カード押下時。押されたデータ 1 件を渡す |

### 10.4 一覧画面の雛形

```vue
<!-- src/features/customer/pages/list/index.vue -->
<script setup lang="ts">
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import CardList from '@/components/ui/CardList.vue'
import { useCustomerListPage } from '../../composables/useCustomerListPage'

const { rows, fields, onSelect } = useCustomerListPage()
</script>

<template>
  <MainLayout>
    <CardList :items="rows" :fields="fields" item-key="id" @select="onSelect" />

    <template #footer>
      <FooterHome />
      <FooterNav icon="mdi-magnify" label="検索" :to="{ name: 'customer-search' }" />
    </template>
  </MainLayout>
</template>
```

```ts
// src/features/customer/composables/useCustomerListPage.ts
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCustomerResponseStore } from '../responseStore'
import { toListItemView } from '../converters'
import { customerListFields } from '../listFields'
import type { CustomerListItemView } from '../types'

export function useCustomerListPage() {
  const router = useRouter()
  const responses = useCustomerResponseStore()
  const rows = computed(() => responses.listItems.map(toListItemView))      // レスポンス → 一覧カードの View

  function onSelect(item: CustomerListItemView) {
    router.push({ name: 'customer-detail', params: { id: item.id } })
  }

  return { rows, fields: customerListFields, onSelect }
}
```

`CardList.vue` は汎用部品なので `<script setup lang="ts" generic="T">` で型引数を受け、ロジック（項目の振り分け、値の整形）は `CardList.ts` の `useCardList(props)` に置く。

## 11. 詳細画面（表示モード／編集モード）

> **今は PoC（2.2）**: 顧客業務は見本データ（`sampleData.ts`）とページのモデル（6.6）で作っていて、この節のストア・業務 API・Input / View は使っていない。この節はデータ層を分けた後の形。

詳細画面は **1 画面で「表示モード」と「編集モード」を切り替える**。フッターの「編集」を押すと、画面遷移せずにその場で入力できる状態になる。入力項目がない業務では表示モードだけを使う。

| モード | main | フッター | 使う型 |
| --- | --- | --- | --- |
| 表示 | 全項目を「項目名: 値」で表示（`v-card` + `v-list`） | ホーム・一覧・編集（強調）・その他 | `XxxDetailView` |
| 編集 | 変更しない項目はそのまま表示、変更できる項目だけ入力欄（`v-form` + `Base〜`）に切り替わる | キャンセル・元に戻す・保存（強調） | `XxxDetailView` ＋ `XxxDetailInput` |

- ルートは `customer-detail` の 1 つだけ。モードは画面ロジック（`useXxxPage()`）の `mode: 'view' | 'edit'` で持つ（URL には出さない）。
- ヘッダーのタイトルは編集モードで「顧客詳細（編集中）」に変える。

### 11.1 画面構成

```
表示モード                          編集モード
┌ ← 顧客詳細 ──────────┐          ┌ ← 顧客詳細（編集中）─┐
│ 氏名 / カナ / 顧客ID     │          │ 氏名 / カナ / 顧客ID     │ ← そのまま表示
│ 状態       取引中        │  編集→   │ 状態      [取引中   ▾]  │
│ 次回訪問日 2026/12/20    │          │ 次回訪問日 [2026/12/20]  │ ← 入力欄に切替
│ 対応メモ   ……           │  ←保存   │ 対応メモ  [……       ]  │
│ 通知       しない        │  ←取消   │ 通知      [  ○ ]       │
├ ホーム 一覧 編集 その他 ┤          ├ キャンセル 元に戻す 保存 ┤
└─────────────────┘          └─────────────────┘
```

- 編集モード中は他の画面へ移るフッター項目（ホーム・一覧など）を出さない。
- 変更できる項目の並び順は表示モードと同じにし、切り替えても位置が動かないようにする。

| フッター項目（編集モード） | 動き |
| --- | --- |
| キャンセル | 入力を捨てて表示モードに戻る。変更があれば確認ダイアログを出す |
| 元に戻す | 入力を編集開始時の値に戻す（編集モードのまま）。変更がないときは無効 |
| 保存（強調） | 入力チェック → 保存 → 表示モードに戻る。変更がないときは無効 |

### 11.2 保存・キャンセルと離脱のルール

- **編集開始**: 「編集」を押した時点の View から Input を作り（`createCustomerDetailInput(view)`）、編集開始時の値として控えておく。
- **保存**: `v-form` の `validate()` → 業務 API（`updateCustomer`、`callApi` 経由）→ 成功したら `BaseSnackbar` で「保存しました」を出し、レスポンス用ストアの詳細を更新して**表示モードに戻る**。失敗時は `callApi` がエラーを通知し、入力を残して編集モードのまま。
- **キャンセル**: 変更がなければすぐ表示モードへ。変更があれば `BaseConfirmDialog`「変更を破棄しますか？」で確認し、破棄なら表示モードへ。
- **変更の検知**: 編集開始時の Input と現在の Input を比べて `isDirty` を `computed` で持つ。変更がないときは「保存」「元に戻す」を `disabled` にする。
- **離脱の確認**: 編集モードで変更があるまま、ヘッダーの戻る・端末の戻るで画面を離れようとしたら、同じ確認ダイアログを出す（`onBeforeRouteLeave` で共通化。`composables/useLeaveGuard.ts`）。
- 保存中はフッターの「保存」を `loading` にし、二重送信を防ぐ。

### 11.3 画面ロジック（useXxxPage）の雛形

```ts
// src/features/customer/composables/useCustomerDetailPage.ts（抜粋）
import { computed, ref, onMounted } from 'vue'
import type { VForm } from 'vuetify/components'
import { useLeaveGuard } from '@/shared/navigation/useLeaveGuard'
import { useConfirm } from '@/shared/notify/useConfirm'
import { useNotify } from '@/shared/notify/useNotify'
import { useCustomerResponseStore } from '../responseStore'
import { getCustomerDetail, saveCustomerDetail } from '../api'
import { toDetailView, toUpdateParams } from '../converters'          // 一覧と共通の変換は converters.ts（5.3）
import { createCustomerDetailInput, type CustomerDetailInput } from '../types'

export function useCustomerDetailPage(props: { id: string }) {
  const store = useCustomerResponseStore()          // 詳細のレスポンスを置く（編集中の値は ref で持つ）
  const confirm = useConfirm()                      // BaseConfirmDialog を開いて結果を返す
  const notify = useNotify()                        // BaseSnackbar で通知

  const mode = ref<'view' | 'edit'>('view')
  const form = ref<VForm>()
  const input = ref<CustomerDetailInput>()          // 編集中の値
  const original = ref<CustomerDetailInput>()       // 編集開始時の値（元に戻す・変更検知用）
  const saving = ref(false)

  const view = computed(() => (store.detail ? toDetailView(store.detail) : null))   // レスポンス → 表示用（CustomerDetailView）
  const isEditing = computed(() => mode.value === 'edit')
  const isDirty = computed(() => isEditing.value && JSON.stringify(input.value) !== JSON.stringify(original.value))
  const title = computed(() => (isEditing.value ? '顧客詳細（編集中）' : '顧客詳細'))

  function onEdit() {
    if (!store.detail) return
    original.value = createCustomerDetailInput(store.detail)   // レスポンス → 編集の入力
    input.value = createCustomerDetailInput(store.detail)
    mode.value = 'edit'
  }

  function onRevert() {
    input.value = structuredClone(original.value)
  }

  async function onCancel() {
    if (isDirty.value && !(await confirm('変更を破棄しますか？'))) return
    mode.value = 'view'
  }

  async function onSave() {
    const { valid } = (await form.value?.validate()) ?? { valid: false }
    if (!valid || !input.value) return
    saving.value = true
    const result = await saveCustomerDetail(props.id, toUpdateParams(input.value))   // 入力 → リクエストの変換は画面ロジック
    saving.value = false
    if (!result.ok) return                                // 失敗時は入力を残して編集モードのまま
    store.setDetail(result.data)                          // 更新後のレスポンスをストアにセット
    notify.success('保存しました')
    mode.value = 'view'
  }

  useLeaveGuard(isDirty)                              // 編集中に変更ありで画面を離れるときに確認

  onMounted(async () => {
    const result = await getCustomerDetail(props.id)
    if (result.ok) store.setDetail(result.data)
  })

  // フッターの部品（ページの #footer）に渡す値と関数も返す
  return { form, view, input, isEditing, title, isDirty, saving, onEdit, onCancel, onRevert, onSave }
}
```

`.vue` 側は `isEditing` で項目ごとに表示と入力欄を出し分ける（`<template v-if="isEditing">` に `BaseSelect` など、`v-else` に値の表示）。

```ts
// src/features/customer/types.ts（追加分）

/** 画面用入力インターフェース: 顧客詳細の編集モードの入力項目 */
export interface CustomerDetailInput {
  status: string | null
  nextVisitDate: string      // 'YYYY-MM-DD'、未入力は ''
  memo: string
  notify: boolean
}

export const createCustomerDetailInput = (view: CustomerDetailView): CustomerDetailInput => ({
  status: view.statusCode,
  nextVisitDate: view.nextVisitDateRaw,
  memo: view.memo,
  notify: view.notify,
})
```

- 入力部の初期値に使う値（区分コードや整形前の日付）は、`XxxDetailView` に表示用とは別の項目として持たせる（例: 表示用 `statusLabel` と入力用 `statusCode`）。

---

## 12. 読み取り画面（バーコード／QR／OCR／RFID）と紐づけ画面

### 12.1 方針

- **画面は 1 つ**（`features/scan/pages/index.vue`、ルート `scan`）。バーコード・QR・OCR を別画面にはしない。ヘッダー／フッター・結果の一覧・結果の返し方が共通で、違うのは「読み取り処理」だけのため。
- **画面にカメラのプレビューは置かない**。フッターの「読み取り」を押すと読み取りを 1 回行い、読み取れたら**結果が画面の一覧に 1 件追加**される。
- **呼び出し元がパラメータで動きを決める**: 使えるモード（1 つ〜3 つ）、最初のモード、複数件を読むか（`multiple`）、結果を入れる先（`target`）、タイトル。
- **読み取り処理はモード別の `.ts`**（`shared/scan/engines/`）に分け、同じインターフェース `ScanEngine` で扱う。画面はモードに応じてエンジンを差し替えるだけ。
- **エンジンの下に「読み取りデバイス」層**を置く。実際に読むのは**端末カメラ**か**外部機器**（ハンディ端末の読み取り部・外付けリーダー等。メーカー SDK は `.aar`）のどちらかで、モードごとにどちらを使うかは設定で切り替える（12.8）。画面とエンジンはデバイスの違いを知らない。
- 今は画面レイアウトが目的なので、デバイスは**仮実装**（少し待ってサンプル値を返す `mockDevice`）。実機での読み取りは Capacitor 化のときにデバイスの中身を差し替える（12.5、12.8）。

### 12.2 呼び出し方と結果の受け取り

```ts
// src/shared/scan/types.ts
export type ScanMode = 'barcode' | 'qr' | 'ocr' | 'rfid'

export interface ScanRequest {
  modes: ScanMode[]          // 使えるモード。1 つならモード切替を出さない
  initialMode?: ScanMode     // 省略時は modes[0]
  multiple?: boolean         // true: 読み取るたびに一覧へ追加 / false（既定）: 1 件だけ保持し、読み直すと置き換え
  target: string             // 結果の受け取り先を識別するキー（例: 'customer-search.code'）
  title?: string             // ヘッダーのタイトル（省略時「読み取り」）
  link?: LinkRequest         // 指定すると「確定」が「紐づけへ」になり、紐づけ画面へ進む（12.7）
}

/** 読み取り 1 件 */
export interface ScanItem {
  mode: ScanMode
  value: string              // 読み取った文字列（OCR は認識したテキスト）
  format?: string            // バーコードの種類（EAN-13、CODE128 など）
}

/** 呼び出し元へ返す結果 */
export interface ScanResult {
  target: string
  items: ScanItem[]          // multiple: false なら 1 件
}
```

- **呼び出し**: `openScan(request)` が `router.push({ name: 'scan', query: { modes: 'barcode,qr', target, title } })` を行う。パラメータはクエリで渡す（再読み込みしても復元できる）。
- **結果の返し方**: 読み取り画面で「確定」を押すと、結果を `useScanStore`（Pinia）に置いて `router.back()` で呼び出し元に戻る。
- **受け取り**: 呼び出し元の画面ロジック（`useXxxPage()`）は `useScanResult(target, (result) => { ... })` を書いておく。画面に戻ったときにストアに自分宛て（`target` が一致）の結果があれば受け取り、ストアからは消す（1 回だけ受け取る）。
- キャンセル時は結果を置かずに戻るだけ。

```ts
// 呼び出し元: src/features/customer/composables/useCustomerSearchPage.ts（抜粋）
import { openScan, useScanResult } from '@/shared/scan/useScan'

const SCAN_TARGET = 'customer-search.code'

function onScanCode() {
  openScan({ modes: ['barcode', 'qr', 'ocr'], target: SCAN_TARGET, title: '顧客コードの読み取り' })
}

useScanResult(SCAN_TARGET, (result) => {
  condition.value.code = result.items[0]?.value ?? ''   // 検索条件（画面用入力インターフェース）に入れる
})
```

```vue
<!-- 呼び出し元の .vue: 入力欄の右端に読み取りアイコンを付ける -->
<BaseTextField v-model="condition.code" label="顧客コード"
  append-inner-icon="mdi-barcode-scan" @click:append-inner="onScanCode" />
```

- 検索画面では「入力欄の右端の読み取りアイコン」から呼ぶのを基本にする（どの項目に入るかが明確なため）。
- 1 項目だけ読み取りたい場合は `modes: ['barcode']` のように 1 つだけ渡す。

### 12.3 読み取り画面の構成

```
┌ header: ← 顧客コードの読み取り ───┐
│ [バーコード][ QR ][ 文字 ]   ← BaseButtonToggle（modes が 1 つなら出さない）
│ 読み取り結果 3 件                   │
│ ┌────────────────────┐ │
│ │ 4901234567894   EAN-13      🗑 │ │ ← 読み取るたびに 1 件追加（新しいものが上）
│ │ 4987654321098   EAN-13      🗑 │ │    🗑 でその 1 件を削除
│ │ ABC-12345        文字（OCR）  🗑 │ │
│ └────────────────────┘ │
│ （0 件のとき）「読み取り」を押してください │
├ footer: キャンセル  読み取り  確定 ──┤
└──────────────────────────┘
```

| フッター項目 | 動き |
| --- | --- |
| キャンセル | 結果を返さずに呼び出し元へ戻る |
| 読み取り（強調） | 選んでいるモードで 1 回読み取る。読み取れたら結果の一覧に追加（`multiple: false` なら置き換え）。読み取り中は `loading` |
| 確定 | 一覧の結果を呼び出し元に返して戻る。0 件のときは無効 |

- 画面にカメラのプレビュー枠は置かない。カメラが必要なモードでは、「読み取り」を押している間だけ端末側（プラグイン）の読み取り画面が開き、読み取れたら自動で閉じてこの画面に戻る。
- 結果の一覧は `v-list`（値・種類・削除アイコン）。OCR の結果は誤認識があるので、行を押すと `BaseTextField` で手直しできる。
- 同じ値を続けて読んだ場合は追加しない（重複は 1 件にまとめる）。

### 12.4 読み取り処理（エンジン）の分け方

```ts
// src/shared/scan/engines/types.ts
import type { ScanItem } from '../types'

export interface ScanEngine {
  /** 1 回読み取る。読み取れなかった・中止したときは null（バーコード／QR／OCR） */
  scan?(): Promise<ScanItem | null>
  /** 連続読み取りを始める。読み取るたびに onItem を呼ぶ（RFID） */
  start?(onItem: (item: ScanItem) => void): Promise<void>
  /** 連続読み取りを止める（RFID） */
  stop?(): Promise<void>
}
```

- `barcodeEngine.ts` / `qrEngine.ts` / `ocrEngine.ts` / `rfidEngine.ts` がそれぞれ `ScanEngine` を実装する。`useScanPage()` はモードに対応するエンジンの `scan()` を呼んで、結果を一覧に足すだけ（モード別の分岐を画面に書かない）。
- **エンジンはデバイスを呼ぶだけ**にする。エンジンの役目はモードごとの後処理（OCR の空白・改行の整理、バーコード種類名の統一、RFID の EPC の表記の統一と重複まとめなど）で、カメラか外部機器かは `getDevice(mode)` が決める（12.8）。

```ts
// src/shared/scan/engines/barcodeEngine.ts（例）
import { getDevice } from '../devices/getDevice'

export const barcodeEngine: ScanEngine = {
  async scan() {
    const device = await getDevice('barcode')
    const item = await device.scan('barcode')
    return item ? { ...item, format: normalizeFormat(item.format) } : null
  },
}
```

- **今は仮実装**: どのモードも `mockDevice` に繋がり、`scan()` は 0.8 秒待ってサンプル値（例: `4901234567894`）を返す。

### 12.5 実機対応の候補（Capacitor 8 化のとき）

> **2026-12-17 決定**: カメラも付属機器も**メーカー SDK（`.aar` 2 つ）**で制御する。下の表の Capacitor 公式・コミュニティのカメラ系プラグインは使わない（参考として残す）。構成は 12.8。

| モード | 候補 | 備考 |
| --- | --- | --- |
| モード | 端末カメラ（`cameraDevice`） | 外部機器（`externalDevice`） |
| --- | --- | --- |
| バーコード／QR | `@capacitor-mlkit/barcode-scanning`（ML Kit）。1 つで両方に対応。ブラウザ確認用には `@zxing/browser` | メーカー SDK（`.aar`）を自作プラグインで包む |
| OCR | `@pantrist/capacitor-plugin-ml-kit-text-recognition` または `@capacitor-community/image-to-text`。ブラウザ確認用には `tesseract.js`（日本語は精度・速度に注意） | SDK が OCR に対応している場合のみ |
| RFID | —（カメラでは読めない） | メーカー SDK（`.aar`）を自作プラグインで包む。ブラウザでは動かない |

- どれを使うかは Capacitor 化のときに実機で試して決める（未決事項）。どのプラグインも **Capacitor 8 対応版（多くは 8.x）** を入れる。**デバイスの中だけを差し替え**、エンジン・画面・呼び出し方は変えない。

### 12.6 RFID モード

RFID も**同じ読み取り画面のモードの 1 つ**として扱う（別画面にしない）。違いは「1 回ずつ」ではなく「連続で読む」ことだけ。

| 項目 | バーコード／QR／OCR | RFID |
| --- | --- | --- |
| フッターの「読み取り」 | 押すたびに 1 回読む | 押すと読み取り開始、もう一度押すと停止（ボタンの表示が「停止」に変わる） |
| 結果の一覧 | 1 件ずつ追加 | 読み取り中は読めたタグが次々に追加される。**同じタグは 1 件にまとめる** |
| 件数表示 | 「読み取り結果 n 件」 | 読み取り中は「読み取り中… n 件」と件数を大きく表示 |
| 画面を離れるとき | — | 読み取り中なら必ず停止してから戻る |

- `multiple` は RFID では常に `true` として扱う。
- **EPC は「空白なし・大文字」に揃える**（`rfidEngine.ts` の `normalizeEpc()`）。SDK によって区切りの空白や大文字・小文字が違うため、揃えてから重複をまとめ、画面にも保存にもこの表記を使う。
- **出力（読み取り距離）の設定は任意**: 必要な業務だけ、フッターの「その他」（sheet）から 強／中／弱 を選べるようにする（`ScanRequest` に `rfidPower?: 'high' | 'middle' | 'low'` で初期値を渡せる）。

### 12.7 紐づけ画面（読み取った値を ○○ID に紐づける）

読み取ったタグやコードを、業務の ID（顧客ID・資産ID など、**○○ の部分は業務ごとに変わる**）に紐づけて登録する画面。読み取り画面と同じく**全業務共通の 1 画面**（`features/link/pages/index.vue`、ルート `link`）にし、業務ごとの違いはパラメータと「紐づけ処理の登録」で吸収する。

**流れ**

```
呼び出し元 ──openScan({ ..., link: { kind: 'customer' } })──▶ 読み取り画面
  読み取り画面: 読み取り → 一覧に追加 → フッター「紐づけへ」
                                         ▼
  紐づけ画面: ○○ID を入力（または読み取り）→ 確認 → 「登録」
                                         ▼
  登録成功: 「紐づけました」を通知し、読み取り画面を開いた画面まで戻る
```

**画面構成**

```
┌ header: ← 顧客IDに紐づけ ─────────┐
│ 顧客ID [C-000001        ][読取] │ ← BaseTextField。右端アイコンで ID も読み取れる
│ 山田 太郎（確認済み）              │ ← 入力した ID の確認結果（存在しなければエラー表示）
│ 紐づける値 3 件                    │
│  E2003411B802…      RFID     🗑 │ ← 読み取り画面から引き継いだ一覧（削除できる）
│  …                                 │
├ footer: キャンセル  読み取りに戻る  登録 ┤
└──────────────────────────┘
```

| フッター項目 | 動き |
| --- | --- |
| キャンセル | 登録せずに、読み取り画面を開いた画面まで戻る（確認ダイアログあり） |
| 読み取りに戻る | 読み取り画面に戻って追加で読む（一覧は引き継ぐ） |
| 登録（強調） | ID が確認済みで、値が 1 件以上のときだけ押せる。登録 → 通知 → 呼び出し元まで戻る |

**パラメータと業務ごとの処理**

```ts
// src/shared/link/types.ts
export interface LinkRequest {
  kind: string               // 業務の種類。linkHandlers に登録したキー（例: 'customer', 'asset'）
  idValue?: string           // ○○ID が分かっていれば最初から入れておく
}

/** 業務ごとに 1 つ登録する紐づけ処理 */
export interface LinkHandler {
  idLabel: string                                    // 画面に出す ID の名前（例: '顧客ID'）→ タイトル「顧客IDに紐づけ」
  verify(id: string): Promise<ApiResult<string>>     // ID の確認。成功なら表示名（例: '山田 太郎'）
  save(id: string, items: ScanItem[]): Promise<ApiResult<void>>  // 紐づけの登録（業務 API 経由）
}
```

```ts
// src/features/customer/link.ts（業務側で登録する）
import { registerLinkHandler } from '@/shared/link/linkHandlers'
import { verifyCustomerId, linkCustomerTags } from './api'

registerLinkHandler('customer', {
  idLabel: '顧客ID',
  verify: verifyCustomerId,
  save: linkCustomerTags,
})
```

- 紐づけ画面は `kind` から登録済みの `LinkHandler` を取り出して使うだけで、業務ごとの分岐を書かない。業務を増やすときは `features/<業務>/link.ts` を足すだけ。
- 読み取り画面から紐づけ画面への値の受け渡しは、読み取り結果と同じ `useScanStore`（Pinia）を使う。

### 12.8 読み取りデバイス層（端末カメラ／外部機器 SDK）

> プラグインにメソッドを足すときの決まり（Plugin の継承・登録・JS との値の受け渡し）は [docs/guides/native-plugin.md](guides/native-plugin.md) を見る。

読み取りに使う機器は 2 種類ある。**端末カメラ**と、**付属機器**（業務用ハンディ端末の読み取り部や外付けリーダー。コード上の種類名は `external`）。**どちらもメーカーが Android 用 SDK を `.aar` で提供**し、1 アプリだけで使う（ユーザー判断 2026-12-17）。どちらを使ってもエンジン・画面が変わらないよう、間に「デバイス」層を置く。

```
useScanPage() ──▶ engines/（モード別：barcode / qr / ocr / rfid）
                    │ getDevice(mode)
                    ▼
               devices/（機器別）
                 ├─ cameraDevice   ──▶ 自作プラグイン ExternalReader（source=camera）──▶ カメラ SDK（.aar）──▶ 端末カメラ
                 ├─ externalDevice ──▶ 自作プラグイン ExternalReader（source=device）──▶ 付属機器 SDK（.aar）──▶ 付属機器
                 └─ mockDevice     ──▶ 仮実装（ブラウザ・現段階）
```

**デバイスのインターフェース**

```ts
// src/shared/scan/devices/types.ts
import type { ScanItem, ScanMode } from '../types'

export type DeviceKind = 'camera' | 'external' | 'mock'

export interface ScanDevice {
  kind: DeviceKind
  /** このデバイスで読めるモード（例: カメラは RFID を読めない） */
  supports(mode: ScanMode): boolean
  /** 今使えるか（外部機器が繋がっているか、カメラの権限があるか） */
  isAvailable(): Promise<boolean>
  /** 読み取り画面を開いたとき／離れるときに呼ぶ（外部機器の接続・切断。カメラは何もしない） */
  open(): Promise<void>
  close(): Promise<void>
  /** 1 回読む（バーコード／QR／OCR）。読めない・中止は null */
  scan(mode: ScanMode): Promise<ScanItem | null>
  /** 連続で読む（RFID）。読むたびに onItem */
  start?(mode: ScanMode, onItem: (item: ScanItem) => void): Promise<void>
  stop?(): Promise<void>
  /** 機器側のトリガーキーで読んだときの通知（外部機器のみ）。戻り値で購読解除 */
  onTrigger?(onItem: (item: ScanItem) => void): () => void
}
```

**どちらを使うかの決め方**

```ts
// src/shared/scan/devices/deviceConfig.ts
import type { ScanMode } from '../types'
import type { DeviceKind } from './types'

/** モードごとに使うデバイス（上から順に試し、使えるものを選ぶ） */
export const deviceConfig: Record<ScanMode, DeviceKind[]> = {
  barcode: ['external', 'camera'],   // 外部機器があればそれ、なければカメラ
  qr:      ['external', 'camera'],
  ocr:     ['camera'],
  rfid:    ['external'],             // RFID は外部機器のみ
}
```

- `getDevice(mode)` は `deviceConfig[mode]` を上から見て、`supports(mode)` かつ `isAvailable()` の最初のデバイスを返す。どれも使えなければ「読み取り機器が使えません」のエラーにする（画面はメッセージを出すだけ）。
- **ブラウザ（開発時）は、すべて `mockDevice`** にする（`Capacitor.isNativePlatform()` が false のとき。`VITE_SCAN_DEVICE=real` なら実機の選び方を試せる）。Android アプリでは設定どおりに実機を選ぶ（`VITE_SCAN_DEVICE=mock` でビルドすると Android でも `mockDevice`）。
- 端末によって外部機器の有無が違うため、**設定は「優先順」で持ち、実行時に使えるものを選ぶ**。業務ごとに固定したい場合は `ScanRequest` に `device?: DeviceKind` を足して上書きできるようにする（必要になってから）。
- 読み取り画面は、使っているデバイスを結果の一覧の上に小さく表示する（例:「外部機器で読み取り」）。

**パッケージ構成（Android は `android/` の 1 か所だけ）**

自作プラグインは独立した npm パッケージにせず、アプリ本体の Java パッケージの中に `externalreader/` としてまとめる（ユーザー判断 2026-12-17。`android` フォルダが何か所もあると分かりにくいため）。中の分け方（Plugin／Adapter／結果の型）は m-miyawaki-m/capacitor-plugin-lab と同じ考え方。

```
vue-project--261217/
├─ android/                          ← Android はここ 1 か所だけ（Android Studio で開くのもここ）
│  └─ app/
│     ├─ libs/                       メーカー SDK（カメラ・付属機器の .aar）を置く
│     └─ src/main/java/jp/example/gyomuapp/
│        ├─ MainActivity.java        アプリの入口（自作プラグインを登録するだけ）
│        └─ externalreader/          自作プラグイン ExternalReader 一式
│           ├─ ExternalReaderPlugin.java      Capacitor との境界。引数 source で camera / device を選ぶ
│           ├─ ReaderAdapter.java             SDK を包む共通の口（interface）
│           ├─ ReadResult.java                読み取り 1 件（JS に返す形）
│           ├─ ReadListener.java              連続読み取り・トリガーキーの通知の口
│           ├─ ReaderException.java           SDK の失敗をエラーコード付きで包む
│           ├─ camera/                        カメラのメーカー SDK
│           │  ├─ CameraReaderAdapter.java    SDK の呼び方（今は「使えない」を返す雛形）
│           │  └─ CameraResultMapper.java     SDK の型 → ReadResult
│           └─ device/                        付属機器のメーカー SDK（RFID・バーコードリーダー等）
│              ├─ DeviceReaderAdapter.java
│              └─ DeviceResultMapper.java
├─ src/shared/scan/devices/          Web 側（Vue）
│  ├─ externalReader.ts              プラグインの JS 側の定義（ExternalReaderPlugin.java と 1 対 1）
│  ├─ externalReaderWeb.ts           ブラウザ用（常に「使えない」）
│  ├─ sdkReaderDevice.ts             プラグイン → ScanDevice の変換（下の 2 つの共通部分）
│  ├─ cameraDevice.ts                source=camera（端末カメラ）
│  └─ externalDevice.ts              source=device（付属機器）
└─ capacitor.config.ts               appId（= Java のパッケージ名 jp.example.gyomuapp。仮）・appName・webDir
```

| 層 | 知っていること | 知らないこと |
| --- | --- | --- |
| `ExternalReaderPlugin.java` | Capacitor（PluginCall・JSObject・notifyListeners） | メーカー SDK の型 |
| `camera/`・`device/` のアダプターとマッパー | それぞれのメーカー SDK の呼び方・型 | Capacitor・JS |
| `externalReader.ts` | プラグインの JS の API | 画面・SDK |
| `sdkReaderDevice.ts` | `ScanDevice`・プラグインの JS の API | 画面・SDK |

- **SDK が届いたら・替えるとき**: `libs/` に `.aar` を置き、`camera/` か `device/` のアダプターの `TODO(SDK)` を SDK の呼び出しに、マッパーを SDK の型からの変換に書き換える。プラグイン本体・JS の API・Web 側は変えない。
- Capacitor は最小構成（`@capacitor/core`・`android`・`cli` のみ）。公式・コミュニティのプラグインは入れない。プラグインはこの 1 アプリでしか使わないので、独立パッケージにはしない。

**外部機器（メーカー SDK `.aar`）を自作 Capacitor プラグインで包む**

メーカー SDK は Android ネイティブのライブラリなので、Web 側（Vue）から直接は呼べない。**自作の Capacitor プラグイン `ExternalReader`** を作り、Android 側で SDK を呼んで結果を Web 側へ返す。

| 置き場所 | 中身 |
| --- | --- |
| `android/app/libs/<メーカー>.aar` | メーカー SDK。`android/app/build.gradle` が `libs/` の `.aar`・`.jar` をまとめて読み込む（置くだけでよい） |
| `android/app/src/main/java/jp/example/gyomuapp/externalreader/` | `ExternalReaderPlugin.java`（`@CapacitorPlugin(name = "ExternalReader")`）が JS からの呼び出しを引数 `source` で選んだ `ReaderAdapter`（`camera/`・`device/`）に渡し、結果を `call.resolve()`／`notifyListeners("read")` で返す。Capacitor の雛形に合わせて **Java** で書く（Kotlin プラグインを足さずに済む） |
| `android/app/src/main/java/jp/example/gyomuapp/MainActivity.java` | `onCreate` で **`super.onCreate()` より前に** `registerPlugin(ExternalReaderPlugin.class)` を呼んで登録（Capacitor 8 のカスタムコードの手順） |
| `src/shared/scan/devices/externalReader.ts` | TS 側の型と `registerPlugin('ExternalReader', { web: ... })`。web 版（`externalReaderWeb.ts`）は常に「使えない」を返す |
| `src/shared/scan/devices/sdkReaderDevice.ts` | `ExternalReader` を呼んで `ScanDevice` に合わせる（プラグインの値 → `ScanItem` の変換はここだけ）。`cameraDevice.ts`（source=camera）・`externalDevice.ts`（source=device）はこれで作る |

- Capacitor 8 を前提にする（1 章）。`.aar` を読み込むため、メーカー SDK 側の最小 Android バージョンが Capacitor 8 の minSdk 24 と合うか、SDK が compileSdk/targetSdk 36 で動くかを機種選定のときに確認する。
- プラグインはアプリ内（`android/app` の `externalreader/` パッケージ）に置く（1 アプリでしか使わないため）。
- メーカー SDK の名前・型は `camera/`・`device/` のアダプターとマッパーの外に出さない（機種を替えてもそのフォルダの 2 ファイルだけ直せばよい）。

```ts
// src/shared/scan/devices/externalReader.ts（TS 側の定義。抜粋）
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'

export type ReaderSource = 'camera' | 'device'   // どちらのメーカー SDK か

export interface ExternalReadResult {
  source: ReaderSource
  type: 'barcode' | 'qr' | 'ocr' | 'rfid'
  value: string
  symbology?: string          // SDK が返すバーコード種類名
}

export interface ExternalReaderPlugin {
  isAvailable(o: { source: ReaderSource }): Promise<{ available: boolean }>
  open(o: { source: ReaderSource }): Promise<void>        // SDK 初期化・機器接続
  close(o: { source: ReaderSource }): Promise<void>       // 切断・解放
  scan(o: { source: ReaderSource; type: string; timeoutMs?: number }): Promise<{ result: ExternalReadResult | null }>
  startInventory(o: { source: ReaderSource; power?: 'high' | 'middle' | 'low' }): Promise<void>  // RFID 連続読み取り開始
  stopInventory(o: { source: ReaderSource }): Promise<void>
  addListener(event: 'read', fn: (r: ExternalReadResult) => void): Promise<PluginListenerHandle>  // 連続読み取り・トリガーキー
}

export const ExternalReader = registerPlugin<ExternalReaderPlugin>('ExternalReader', {
  web: () => import('./externalReaderWeb').then((m) => new m.ExternalReaderWeb()),  // ブラウザ用（常に「使えない」）
})
```

```java
// android/app/src/main/java/jp/example/gyomuapp/externalreader/ExternalReaderPlugin.java（抜粋）
@CapacitorPlugin(name = "ExternalReader")
public class ExternalReaderPlugin extends Plugin {
    private final Map<String, ReaderAdapter> adapters = new HashMap<>();

    @Override
    public void load() {
        adapters.put("camera", new CameraReaderAdapter());   // camera/ カメラのメーカー SDK
        adapters.put("device", new DeviceReaderAdapter());   // device/ 付属機器のメーカー SDK
    }

    @PluginMethod
    public void scan(PluginCall call) {
        // 引数 source のアダプターの scan(type, timeoutMs) の結果を { result: {...} | null } で返す
    }
    // open / close / isAvailable / startInventory / stopInventory も source のアダプターに渡すだけ
    // 連続読み取り・トリガーキーの結果は notifyListeners("read", data) で通知
}

// android/app/src/main/java/jp/example/gyomuapp/MainActivity.java
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ExternalReaderPlugin.class);   // super.onCreate より前
        super.onCreate(savedInstanceState);
    }
}
```

**読み取り画面との関係**

- 画面に入ったら `device.open()`、離れるとき（キャンセル・確定・戻る）は必ず `device.close()`。RFID の読み取り中なら `stop()` してから閉じる。どちらも `composables/useScanPage.ts` の `onMounted`／`onBeforeUnmount` で行う。
- 外部機器は**本体のトリガーキーでも読める**。読み取り画面が開いている間は `onTrigger()` を購読し、トリガーキーで読んだ値もフッターの「読み取り」と同じく一覧に追加する。画面を離れたら購読を解除する（他の画面ではトリガーキーで何も起きない）。
- カメラは「読み取り」を押したときだけプラグインの読み取り画面が開く（12.3 のとおり、アプリの画面にはプレビューを置かない）。
- **現段階の実装**: Capacitor 8 と `ExternalReader` の雛形（Android 側の `camera/`・`device/` アダプター、TS 側）は導入済み。`.aar` は未配置で、どちらのアダプターも `isAvailable()` が false を返すため、Android アプリでもカメラ・付属機器は使えない扱い（読み取り画面は「読み取り機器が使えません」）。SDK が届くまで Android で読み取りを試すときは `VITE_SCAN_DEVICE=mock` でビルドする（手順は README の「Android ビルド」）。
- `ExternalReader` の `read` イベントは両方の SDK の分が届くので、各デバイスは自分の `source` の結果だけを受け取る。さらに RFID の連続読み取り（`start`）は RFID の結果だけ、トリガーキーの購読（`onTrigger`）は RFID 以外の結果だけを受け取る。

---

## 13. 通信（業務共通ロジック＋通信用メソッド）

> **今は PoC（2.2）**: 顧客業務は見本データ（`sampleData.ts`）とページのモデル（6.6）で作っていて、この節のストア・業務 API・Input / View は使っていない。この節はデータ層を分けた後の形。

### 13.1 方針

ユーザーと決めた形（2026-12-22）: 「ページ → 業務 API → 自動生成の通信クライアント」の 3 段。データの変換はページロジック。

- **ページ（画面ロジック `useXxxPage()`）は業務 API だけを呼ぶ**。通信用メソッド（orval の生成クライアント）を直接呼ばない。
- **業務 API（`features/<業務>/api.ts`）は、通信用メソッドを `callApi()` で包んで呼ぶだけ**にする。1 つの操作で複数の API を呼ぶとき（「詳細を開く」＝顧客の取得＋履歴の取得など）は、業務 API の 1 つの関数にまとめる。**型の変換はしない**（戻り値は通信用の型のまま）。URL 組み立てや `fetch` も書かない。
- 業務 API は業務に 1 つ（大きくなったら分割）。同じ業務の複数の画面（検索・一覧・詳細）から同じ関数を呼ぶ。画面が 1 つしかない業務でも置く。1 回呼ぶだけの操作では `callApi` で包むだけの薄い関数になるが、それでよい（ページから通信用メソッドを直接呼ばないための入口）。
- 別の業務の業務 API が同じエンドポイントを呼ぶのはかまわない（通信そのものは通信用メソッド 1 つにまとまっている）。
- 業務共通の通信ロジック **`callApi()`** は、ローディング表示・エラー通知・結果の型（`{ ok, data }` / `{ ok, error }`）を全業務でそろえる。
- 業務 API の結果は、**ページロジックがそのままレスポンス用ストアに入れ**、ストアのレスポンスから自分のモデル・View に変換する（5.3・6.2）。
- 通信用メソッドは **orval で自動生成する**。このプロジェクトではまだ orval を導入せず、同じ形（`getCustomers(params)` → `Promise<{ data, status }>`）の仮実装をモックデータで置く。

### 13.2 呼び出しの層

```
画面ロジック（composables/useXxxPage.ts）       … 入力チェック・活性判定・遷移。Input → リクエスト、
  │                                                ストアのレスポンス → モデル／View の変換（共通の変換は converters.ts）
  ├─ レスポンス用ストア（responseStore.ts）      … レスポンスを通信用の型のまま置くだけ（getter／setter）
  ├─ UI 用ストア（uiStore.ts）                  … 画面をまたいで残す UI の状態（検索条件など）
  ↓
業務 API（features/<業務>/api.ts）              … 通信用メソッドを callApi で包んで呼ぶ、複数の呼び出しのまとめ。変換しない
  ↓ callApi(() => 通信用メソッド(...))
業務共通の通信ロジック（shared/api/callApi.ts） … ローディング、エラー通知、結果を { ok, data } / { ok, error } で返す
  ↓
通信用メソッド（api/client/）               … orval の生成クライアント（今は仮実装でモックデータを返す）
```

| 層 | import してよいもの |
| --- | --- |
| 画面ロジック（`useXxxPage()`）| レスポンス用・UI 用ストア、業務 API、`converters.ts`、`types.ts`、通信用の型（`import type` だけ） |
| `converters.ts` | `types.ts`、通信用の型（`import type` だけ）。純粋な関数だけで、通信・ストアは触らない |
| レスポンス用ストア | 通信用の型（`import type` だけ）。業務 API も通信も呼ばない |
| UI 用ストア | `types.ts`（Input と初期値関数）。業務 API も通信も呼ばない |
| 業務 API | `callApi`、通信用メソッド、通信用の型 |
| `callApi` | 通信用メソッドには依存しない（全業務共通） |

### 13.3 通信用メソッド（仮実装）

orval の生成物と差し替えやすいよう、名前と形を揃えておく。

- ファイルは API のまとまり（≒業務）ごとに `api/client/<業務>.ts`。
- 関数名は「動詞＋名詞」（`getCustomers` / `getCustomer` / `updateCustomer`）。将来の OpenAPI の `operationId` と合わせる。
- 戻り値は `Promise<{ data: T; status: number }>`。エラー時は `ApiError` を throw する。
- 中身はモックデータを返すだけ（少し待ってから返すと、ローディング表示も確認できる）。

```ts
// src/api/client/customer.ts（仮実装）
import type { CustomerListResponse, GetCustomersParams } from './model'

const MOCK: CustomerListResponse = {
  items: [
    { id: '1', name: '山田 太郎', kana: 'ヤマダ タロウ', area: '関東', phone: '03-0000-0000', lastVisitDate: '2026-12-01' },
    { id: '2', name: '佐藤 花子', kana: 'サトウ ハナコ', area: '近畿', phone: '06-0000-0000' },
  ],
}

export async function getCustomers(params: GetCustomersParams) {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const items = MOCK.items.filter((c) => !params.name || c.name.includes(params.name))
  return { data: { items }, status: 200 }
}
```

### 13.4 callApi（業務共通の通信ロジック）

業務 API から通信用メソッドを呼ぶときの共通入口。

- 通信中は共通の通信中フラグ（`useApiStatus`）を立てる → `MainLayout` のプログレスバーに反映
- `ApiError` を受けたらメッセージを決めて `BaseSnackbar` で通知（ステータス別の文言はここで一元管理）
- 結果は例外ではなく `{ ok: true, data }` / `{ ok: false, error }` で返す → 呼び出し側は `if (!result.ok) return` だけで済む
- 通知を出したくない呼び出しは `callApi(fn, { notify: false })`

```ts
// src/shared/api/callApi.ts
import { ApiError } from './ApiError'
import { useApiStatus } from './useApiStatus'

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }

export interface CallApiOptions {
  notify?: boolean          // エラー時に通知するか（既定 true）
}

export async function callApi<T>(
  request: () => Promise<{ data: T }>,
  options: CallApiOptions = {},
): Promise<ApiResult<T>> {
  const status = useApiStatus()
  status.begin()
  try {
    const res = await request()
    return { ok: true, data: res.data }
  } catch (e) {
    const error = ApiError.from(e)
    if (options.notify !== false) status.notifyError(error)
    return { ok: false, error }
  } finally {
    status.end()
  }
}
```

### 13.5 業務 API（features/<業務>/api.ts）

```ts
// src/features/customer/api.ts
import { callApi, type ApiResult } from '@/shared/api/callApi'
import { getCustomer, getCustomerVisits, getCustomers } from '@/api/client/customer'
import type { CustomerDto, CustomerListResponse, CustomerVisitDto, GetCustomersParams } from '@/api/client/model'

/** 顧客を検索する（1 回呼ぶだけなので callApi で包むだけ。変換はしない） */
export async function searchCustomers(params: GetCustomersParams): Promise<ApiResult<CustomerListResponse>> {
  return callApi(() => getCustomers(params))
}

/** 来店履歴つきで詳細を開く: 顧客と来店履歴を両方取る（1 つの操作で 2 つの API を呼ぶまとめ役の例） */
export async function getCustomerWithVisits(
  id: string,
): Promise<ApiResult<{ customer: CustomerDto; visits: CustomerVisitDto[] }>> {
  const customer = await callApi(() => getCustomer(id))
  if (!customer.ok) return customer
  const visits = await callApi(() => getCustomerVisits(id))
  if (!visits.ok) return visits
  return { ok: true, data: { customer: customer.data, visits: visits.data.items } }
}
```

```ts
// src/features/customer/converters.ts（同じ業務の複数の画面で使う変換。5.3）
import type { CustomerDto } from '@/api/client/model'
import type { CustomerListItemView } from './types'

/** レスポンスの顧客 → 一覧カード 1 件。項目名の違いや表示用の整形はここで吸収する */
export function toListItemView(dto: CustomerDto): CustomerListItemView {
  return {
    id: dto.id,
    name: dto.name,
    kana: dto.kana,
    area: dto.area,
    phone: dto.phone ?? '-',
    lastVisit: dto.lastVisitDate ? dto.lastVisitDate.replaceAll('-', '/') : '-',
  }
}
```

```ts
// 一覧画面のロジック（抜粋）: ストアのレスポンスから表示を computed で作る
const responses = useCustomerResponseStore()
const rows = computed(() => responses.listItems.map(toListItemView))
```

- 画面の型（`XxxInput` / `XxxView`、`features/<業務>/types.ts`）と通信用の型（`api/client/model.ts`）は分ける。通信用の型が変わっても、直すのは変換（ページロジック・`converters.ts`）だけで、テンプレートと部品は直さずに済む（5.3）。

### 13.6 orval を導入するとき

- `api/client/` を orval の生成物に置き換える（関数名・戻り値の形を揃えてあるので、業務 API の import 先を変える程度で済む想定）。
- 実際の `fetch`（ベース URL、共通ヘッダー・認証、タイムアウト、エラー応答を `ApiError` にする）は orval の **mutator**（生成された関数が使う通信処理を自前の関数に差し替える仕組み）として共通化する。ローディング表示とエラー通知は今のまま `callApi` が受け持つ。
- `callApi`・業務 API・ページロジックの書き方は変えない。

---

## 14. 開発ルール（その他）

- `npm run type-check`（vue-tsc）と `npm run lint` が通ることを PR の条件にする。
- 実 API ができるまでは `api/client/` の仮実装（モックデータ）で画面を作る（13.3）。
- 画面ロジック（`useXxxPage()`）の単体テストは Vitest（必要になった時点で導入）。
- コードを足したら TSDoc も書き、`npm run docs:check` が通ることを PR の条件にする（16 章）。

---

## 15. 決定事項と未決事項

決定（2026-12-17 確認）:

- 「App」は最初に表示する画面。そこから Home（＝メニュー画面）へ遷移する。
- 最終的には Capacitor でネイティブアプリ化する（**Capacitor 8** を使う。プラグインも 8.x 対応版）。当面は画面レイアウトのみ、スマホサイズで作る。
- 一覧はカード型。表示項目は任意に指定でき、カード押下で詳細へ遷移する。
- 画面に置く UI 部品（ボタン・トグル・プルダウン等）は Vuetify 部品をラップした `Base〜` コンポーネントを使う。
- 検索条件は 4 項目程度ごとのグループに分け、アコーディオン（`BaseAccordion`）で開閉できるようにする。最初のグループは開いておき、閉じたグループは入力済み件数を見出しに出す。
- 状態はストア（データ置き場: state・getter/setter・reset のみ）、入力チェック・活性判定は画面ロジック、通信は業務ロジックに置く（型変換は 2026-12-22 にページロジックへ変更。下の 2026-12-22 の決定）。入力条件はストアの Input をそのまま v-model に使い、別機能へ移るときに reset する。子コンポーネントは props／v-model で受け渡すだけで状態を持たない。
- 画面の入力項目は画面用入力インターフェース（`XxxInput`）、表示データは画面表示用データインターフェース（`XxxView`）を使う。
- 詳細画面は 1 画面で表示モード／編集モードを切り替える（画面遷移しない）。フッターの「編集」で編集モードになり、フッターがキャンセル・元に戻す・保存に変わる。保存成功・キャンセルで表示モードに戻る。
- バーコード・QR・OCR・RFID の読み取りは共通の読み取り画面 1 つ。呼び出し元のパラメータ（使えるモード・複数件か・結果の受け取り先）で切り替える。画面にプレビューは置かず、「読み取り」ボタンで読み取るたびに結果が一覧に追加され、「確定」で呼び出し元の入力項目に返す。RFID は押して開始／停止の連続読み取りで、重複はまとめ、出力設定は任意。読み取り処理はモード別の `.ts`（当面は仮実装）。
- 読み取りに使う機器は端末カメラか外部機器。エンジンの下にデバイス層（`ScanDevice`）を置き、モードごとに優先順の設定で選ぶ。外部機器はメーカー SDK（`.aar`）を自作 Capacitor プラグイン `ExternalReader` で包んで呼ぶ（当面は仮実装）。
- 読み取った値を ○○ID（業務ごとに変わる）に紐づける共通の紐づけ画面を置く。読み取り画面から「紐づけへ」で進み、業務ごとの ID 確認・登録処理は `LinkHandler` として登録する。
- フッターは共通部品 `MainFooter` 1 つを全画面で使い、画面ごとに定義配列で中身を変える。項目はアイコンで画面遷移（nav）、ボトムシートでメニュー表示（sheet）、ボタン（action）の 3 種類。
- フッターはアイコン主体（アイコン＋小ラベル、均等幅）で、並べるのは最大 5 個。

- App 画面はアプリ名と開始ボタンのみ。押下でメニュー（Home）へ遷移する（ログイン等は置かない）。
- 通信は業務共通ロジック（`callApi`）を経由し、業務ロジック内では通信用メソッドを呼び出すだけにする。orval は今は導入しない（通信用メソッドは仮実装）。
- 各関数・型・コンポーネントには厚めの日本語 TSDoc を書き、コメントから仕様書を生成する（TypeDoc＋vue-docgen-api。16 章）。

決定（2026-12-21 確認）:

- 画面まわりの構成は `layouts/MainLayout/`・`components/ui/`・`features/<業務>/` の 3 つにする（2 章）。ページは `features/<業務>/pages/<画面>/index.vue`（顧客のように画面が複数ある業務は `pages/search/index.vue` のように画面ごとのフォルダ）。業務に属さない画面（start / home / scan / link）も `features/` に置く。
- ページは `MainLayout`（header / main / footer）で包み、main に UI 部品（`components/ui/`）と業務の部品（`features/<業務>/components/`）を並べる（4 章）。
- 画面のスクリプトは `features/<業務>/composables/useXxxPage.ts` に切り出す（画面と同名の `.ts` に置く決まりはやめた。5 章）。
- 値はページが持ち、部品には `v-model`（`defineModel`）で渡す。部品は props を直接書き換えず、値・判定ロジックを持たない。値の変化への反応は `useXxxPage()` の `watch`、emit は「押した」などの操作だけ。押したらすぐ遷移するものは emit → `router.push`、選んでから確定するものは `v-model` ＋確定時に遷移（6.5）。
- ページは MainLayout の `#header`・main・`#footer` に部品を置くだけで作る（移植しやすさのため。フッター項目の定義配列は廃止）。header は `MainHeader`（戻る＋ページ名＋ヘルプ）、footer は `FooterHome`・`FooterNav`・`FooterAction`・`FooterSheet`＋`SheetItem`。ヘルプは今はダイアログで「準備中」を出す仮実装（PDF 表示などは未定）（4 章）。
- メニューはアコーディオン＋遷移だけのボタン（`BaseButton` の `to`）をテンプレートにべた書きする（メニュー定義のデータは持たない）。画面は CSS を足さず Vuetify の部品を並べるだけで作り、データのやり取り・ロジックは最小限、データはべた書きでもよい（データ層は後から分ける。ユーザー判断 2026-12-21）。
- ストアは getter / setter だけ。読み込んだデータ（レスポンス）はストアに置く。一覧 → 詳細は ID を URL で渡す（6.2）。子・孫の値も親の `v-model` で管理し、部品の階層は 2 段までを目安にする（6.5）。
- Vuetify 4 に上げる（4.4 系）。アコーディオンの開閉の動き（伸び縮み・見出しの広がり・波紋）は止める（BaseAccordion で Vuetify の props と defaults だけを使う）。
- 顧客業務は PoC（ワイヤーフレームの代わり）にする。見本データをべた書きし、ストア・通信・入力チェックは置かない（2.2）。
- `layouts/`・`components/ui/`・PoC の業務のページ一式は、vue・vue-router・vuetify だけで動くようにし、別のプロジェクトへコピーしてルートを足すだけで動かせるようにする（2.1）。
- ページごとにモデル型を 1 つ持ち、子・孫にはその一部を v-model で渡す。ページ間は小さな型（検索条件はクエリ、ID は URL）だけ。モデルは業務ごとに作り、汎用型にはしない（6.6）。

決定（2026-12-22 確認）:

- 通信は「ページ（`useXxxPage()`）→ 業務 API（`features/<業務>/api.ts`）→ 通信用メソッド（orval の生成クライアント）」の 3 段にする。ページから生成クライアントを直接呼ばない。業務 API は `callApi` で包んで呼ぶ・複数の呼び出しをまとめるだけで、型の変換はしない（13 章）。
- 業務 API の結果は、ページロジックが通信用の型のままレスポンス用ストアに入れる。データの変換（Input → リクエスト、ストアのレスポンス → ページのモデル／View）は各ページの画面ロジックで行い、同じ業務の複数の画面で使う変換は `features/<業務>/converters.ts` にまとめる（5.3・6.1・6.2）。
- 業務のストアは**レスポンス用（`responseStore.ts`）と UI 用（`uiStore.ts`）の 2 つ**に分ける。レスポンス用は業務 API の結果を通信用の型のまま、UI 用は画面をまたいで残す UI の状態（検索条件・アコーディオンの開閉など）を持つ。その画面だけの一時的な状態は `useXxxPage()` の `ref`（6.2）。

未決:

1. 実 API の認証方式。
2. orval を導入する時期と、OpenAPI 定義の置き場所。
3. 読み取りの実機用プラグイン（12.5 の候補から、Capacitor 化のときに実機で選ぶ）。
4. 外部機器のメーカー・機種と SDK（`.aar`）。その SDK が対応するモード（バーコード／QR／OCR／RFID のどれか）と、トリガーキーの通知方法。
5. モードごとのデバイスの優先順（12.8 の `deviceConfig` は仮の案）。
6. Capacitor 9 へ上げる時期（Capacitor 8 は公式ドキュメント上メンテナンス終了扱いのため）。
7. ヘルプの中身（画面ごとの PDF をアプリ内の全画面ダイアログで出す案。PDF の単位・置き場所・表示方法）。

---

## 16. コメント（TSDoc）と仕様書の生成

### 16.1 方針

- TypeScript／Vue には Java の Javadoc にあたる標準の仕組みとして **TSDoc**（`/** ... */` の中に `@param` `@returns` などのタグを書く書き方）がある。エディター（VS Code／Volar）のホバー表示にもそのまま出る。
- このプロジェクトでは **すべての関数・型・ストア・composable・コンポーネントに TSDoc を書き**、コメントから仕様書を生成する。
  - `.ts` … **TypeDoc**（`typedoc` + `typedoc-plugin-markdown`）で HTML と Markdown を生成する。
  - `.vue` … **vue-docgen-api** で props／emits／slots／v-model を読み取り、`scripts/gen-component-docs.mjs` で 1 ファイルの Markdown にする（TypeDoc の HTML にも「Vueコンポーネント仕様」として載る）。
  - `useXxx()`・ストアの**中の処理** … TypeDoc は export した宣言しか載せないので、`scripts/gen-logic-docs.mjs` が構文木から状態（`ref`）・算出値（`computed`）・中の関数・`watch`／`onMounted` などの呼び出しを拾い、直前の TSDoc と合わせて 1 ファイルの Markdown にする（TypeDoc の HTML にも「画面ロジック詳細」として載る）。
- 生成物はコミットしない（`docs/reference/` は .gitignore 済み）。必要なときに `npm run docs` で作り直す。

| コマンド | 内容 | 出力先 |
| --- | --- | --- |
| `npm run docs` | 仕様書を生成する | `docs/reference/html/index.html`（ブラウザで開く）、`docs/reference/markdown/`、`docs/reference/components.md`（Vue 部品）、`docs/reference/logic.md`（画面ロジック詳細） |
| `npm run docs:check` | TSDoc の抜けを調べる（抜けがあれば失敗） | なし（一覧を表示） |

### 16.2 何に書くか（必須）

| 対象 | 書く場所 | 必須の内容 |
| --- | --- | --- |
| ファイル（モジュール） | ファイル先頭（import より前） | 何のファイルか 1〜3 行＋方針書の章。最後に `@packageDocumentation` |
| export する関数・composable | 宣言の直前 | 1 行目に要約（何をするか）、空行のあと詳しい説明（いつ・なぜ使うか、処理の流れ、境界の扱い）。引数ごとに `@param`、戻り値があれば `@returns`、例外を投げるなら `@throws` |
| composable・ストア（戻り値がオブジェクト） | 宣言の直前 | `@returns` にメンバーを箇条書きで全部書く（1 行に 1 メンバー、「- `名前` … 説明」の形）。型推論の戻り値は TypeDoc が個別に説明を拾えないため |
| interface・type | 宣言の直前とプロパティごと | 型の役割。プロパティごとに 1 行（単位・形式・未入力時の値など）。既定値は `@defaultValue` |
| export する定数 | 宣言の直前 | 何の値か、変えるとどうなるか |
| クラス | クラス・コンストラクター・メソッド・getter ごと | 関数と同じ |
| Vue コンポーネント | `<script setup>` の**先頭**（import より前）の `/** */` | 何の部品か、どこで使うか、ロジックの置き場所（`composables/useXxxPage.ts` の `useXxxPage`）。使い方の例があれば `@example` |
| props | `defineProps<{ ... }>()` の各項目（Props 型を `.ts` に置くときは interface 側） | 1 行の説明。既定値は `withDefaults` から自動で拾う |
| emits | `defineEmits<{ ... }>()` の各項目 | いつ通知するか、引数は何か |
| v-model | `defineModel` の直前の `/** */` | `v-model: 何の値か` |
| slots | `<slot>` の直前の `<!-- @slot 説明 -->` | 何を差し込む場所か |

- 内部の（export しない）関数・定数にも 1 行の `/** */` を付ける（仕様書には出ないが、エディターのホバーで読める）。
- `useXxx()`・ストアの setup 関数の**中**にも書く（「画面ロジック詳細」に載る。抜けは `docs:check` で止まる）。
  - 状態（`ref` など）・算出値（`computed`）… 直前に 1 行。何の値か、何に使うか（例「保存中か（二重押しを防ぎ、保存ボタンを処理中表示にする）」）
  - 中の関数（`onSave` `load` など）… 直前に要約。引数があれば `@param`
  - `watch`・`onMounted`・`onBeforeRouteLeave`・`useScanResult`・`useLeaveGuard` などの呼び出しや、setup 時に実行する `if` 文 … 直前に「**いつ: 何をするか**」の形で 1 行（例「顧客ID が変わったとき: 別の顧客に切り替わったので読み直す」）。`//` ではなく `/** */` で書く

### 16.3 書き方

- 日本語で、**利用者（呼び出す側）が知りたいこと**を書く。コードを読めば分かる「何をしているか」の逐語訳ではなく、**何のために・いつ呼ぶか・境界（未入力・0 件・エラー時）でどうなるか**を書く。
- 方針書の章を `（方針書 12.7）` のように添える。
- タグは次を使う: `@param` `@returns` `@throws` `@example` `@remarks`（注意点） `@see` `@typeParam` `@defaultValue` `@deprecated` `@packageDocumentation`。
- `@example` のコードは ```` ```ts ```` で囲み、**実際のコードと同じ書き方**にする（存在しない関数名を書かない）。
- 別ファイルの宣言へのリンクは `{@link 名前}`。import していない宣言で解決できないときは `{@link shared/api/ApiError!ApiError | ApiError}` の形（モジュールのパス `!` 名前）にする。`.vue` のコメントではリンクを使わず `` `名前` `` と書く。
- コメント行はファイル 300 行・関数 50 行の目安に数えない（目安はコードの行数）。

```ts
/**
 * 顧客を検索する（`GET /customers`）。
 *
 * 通信用メソッドを callApi で包んで呼ぶだけで、型の変換はしない（方針書 13.1）。
 * エラーの通知は callApi が済ませるので、呼び出し側は `if (!result.ok) return` だけでよい。
 *
 * @param params - 検索条件（通信用の型。画面の入力からの変換は画面ロジックが行う）
 * @returns 応答（`data.items` に条件に合う顧客。0 件なら空配列）
 *
 * @example
 * ```ts
 * const result = await searchCustomers(toCustomersParams(condition.value))
 * if (!result.ok) return
 * responses.setListItems(result.data.items)
 * ```
 */
export async function searchCustomers(params: GetCustomersParams): Promise<ApiResult<CustomerListResponse>> {
```

```vue
<script setup lang="ts">
/**
 * 詳細の 1 項目（上に項目名、下に値）。表示だけの部分部品（方針書 6.5）。
 */
defineProps<{
  /** 項目名 */
  label: string
  /** 値（整形済みの文字列） */
  value?: string
}>()
</script>

<template>
  <!-- @slot 値の代わりに出す内容（省略時は value） -->
  <slot>{{ value }}</slot>
</template>
```

### 16.4 チェック

- `npm run docs:check` が次を調べる。抜けがあると一覧を出して失敗する。
  - `.ts`: TypeDoc の「ドキュメントがありません」警告（関数・引数・interface のプロパティ・定数・クラスのメンバーなど）。型推論で生まれた無名の型（`__type`。composable の戻り値オブジェクトなど）は対象外（`@returns` に書く）。
  - `.vue`: コンポーネントの説明、props・emits・slots・v-model の説明。
  - `useXxx()`・ストアの中: 状態・算出値・中の関数・ライフサイクルの呼び出しの説明。
- PR の前に `npm run build` と `npm run docs:check` を通す。

