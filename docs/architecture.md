# 設計方針書（Vue 3 + Vuetify 3 + Vite）

## 0. 概要（先に結論）

| 項目 | 方針 |
| --- | --- |
| 基盤 | Vite + Vue 3（`<script setup lang="ts">`）+ Vuetify 3（3.13 系に固定）+ TypeScript |
| UI 部品 | **Vuetify のコンポーネントのみ**。独自 CSS・他 UI ライブラリは原則禁止（Vuetify のユーティリティクラスで調整） |
| 画面遷移 | `App（起動画面）→ Home（メニュー）→ 業務（検索 → 一覧 → 詳細）`。vue-router（Capacitor 前提で hash 履歴） |
| 画面サイズ | スマホ縦画面（幅 360〜430px）を基準に作る。PC で開いても幅 430px に固定して中央表示 |
| スクリプト分離 | 画面 `Xxx.vue` と同名の `Xxx.ts` を 1 対 1 で置き、ロジックは `useXxx()` 関数として `.ts` に書く。`.vue` 側はマクロ（`defineProps` 等）と `useXxx()` 呼び出しだけ |
| UI 部品のラップ | ボタン・トグル・プルダウン・入力欄などは **Vuetify 部品をラップした共通部品（`Base〜`）** を画面に配置する。画面から `v-btn` 等を直接使わない（8 章） |
| レイアウト継承 | 共通レイアウト `PageLayout.vue`（header / main / footer の 3 スロット）で各画面を**ラップ**する方式。既定のヘッダー（戻る＋タイトル）を持ち、必要な画面だけスロットで上書き |
| 一覧 | 共通部品 `CardList`（`v-card` を縦に並べる）。表示項目は画面ごとの定義配列で自由に指定し、カード押下で詳細へ遷移 |
| 状態管理 | Pinia。業務ごとに 1 ストア（検索条件・検索結果を保持し、一覧→検索に戻っても条件が残る） |
| 通信 | OpenAPI 定義から **orval で通信クライアントを自動生成**。画面・ストアは生成コードを直接呼ばず、**業務共通の通信ロジック `callApi()`** を経由して呼び出す（11 章） |
| 構成 | 業務単位のフォルダ（`src/features/<業務名>/`）に画面・ストア・API・型をまとめる |

---

## 1. 技術スタックとバージョン方針

| パッケージ | バージョン | 備考 |
| --- | --- | --- |
| vue | ^3.5 | |
| vuetify | ~3.13 | **注意**: npm の latest は Vuetify 4 系。必ず `vuetify@3` を指定する |
| vite | ^7 | |
| @vitejs/plugin-vue | 最新 | |
| vite-plugin-vuetify | ^2 | 使用コンポーネントの自動インポート（tree-shaking） |
| vue-router | ^4 | |
| pinia | ^3 | |
| @mdi/font | 最新 | アイコン（Vuetify 標準の MDI） |
| typescript / vue-tsc | 最新 | 型チェックは `vue-tsc --noEmit` |
| eslint / prettier | create-vue 標準構成 | |
| orval | ^8 | OpenAPI → 通信クライアント（`fetch` 版）と MSW モックの自動生成 |
| msw / @faker-js/faker | 最新（開発時のみ） | orval が生成するモックの実行用。実 API ができるまで使う |

「Vuetify の部品以外使わない」の解釈:

- **OK**: Vuetify コンポーネント、Vuetify ユーティリティクラス（`d-flex`, `pa-4`, `text-h6` 等）、Vuetify テーマ、MDI アイコン
- **OK（UI 以外）**: vue-router、pinia、orval（生成コード）、msw（開発時のモック）、日付等のユーティリティ関数
- **NG**: 他の UI コンポーネントライブラリ、生の `<button>` `<input>` `<table>` 等で UI を組むこと、画面ごとの独自 CSS（`<style>` は原則書かない）

---

## 2. ディレクトリ構成

```
src/
├─ main.ts                      # createApp + vuetify + router + pinia
├─ App.vue                      # <v-app> + <router-view/>（幅 430px 固定のみ）
├─ plugins/
│  └─ vuetify.ts                # テーマ・既定値(defaults)・アイコン設定
├─ router/
│  ├─ index.ts                  # createRouter
│  └─ routes.ts                 # 全ルート定義（業務ルートは features から集約）
├─ layouts/
│  ├─ PageLayout.vue            # header / main / footer を持つ共通レイアウト
│  └─ PageLayout.ts             # usePageLayout()（戻る処理など）
├─ pages/                       # 業務に属さない画面
│  ├─ start/
│  │  ├─ AppStartPage.vue       # App（最初の画面）
│  │  └─ AppStartPage.ts
│  └─ home/
│     ├─ HomePage.vue           # Home（メニュー画面）
│     ├─ HomePage.ts
│     └─ menuItems.ts           # メニュー定義（業務の追加はここに 1 行足す）
├─ features/                    # 業務単位
│  └─ customer/                 # 例: 顧客業務
│     ├─ routes.ts              # この業務の 3 ルート
│     ├─ types.ts               # 検索条件・一覧行・詳細の型
│     ├─ api.ts                 # 業務 API（callApi 経由で生成クライアントを呼び、画面用の型に変換）
│     ├─ store.ts               # useCustomerStore（Pinia）
│     ├─ search/
│     │  ├─ CustomerSearchPage.vue
│     │  └─ CustomerSearchPage.ts
│     ├─ list/
│     │  ├─ CustomerListPage.vue
│     │  ├─ CustomerListPage.ts
│     │  └─ listFields.ts       # 一覧カードに出す項目の定義
│     └─ detail/
│        ├─ CustomerDetailPage.vue
│        └─ CustomerDetailPage.ts
├─ components/                  # 複数画面で使う部品（Vuetify の組み合わせのみ）
│  ├─ base/                     # Vuetify 部品のラッパー（8 章）
│  │  ├─ BaseButton.vue
│  │  ├─ BaseSwitch.vue
│  │  ├─ BaseSelect.vue
│  │  ├─ BaseTextField.vue
│  │  └─ ...
│  ├─ CardList.vue              # カード型一覧（全業務の一覧画面で使う）
│  └─ CardList.ts
├─ composables/                 # 画面に依存しない共通ロジック（useLoading 等）
├─ api/
│  └─ generated/                # orval の生成物（手で編集しない。11 章）
│     ├─ customer/customer.ts   # タグ単位の通信関数（getCustomers 等）
│     ├─ customer/customer.msw.ts  # MSW モック
│     └─ model/                 # リクエスト／レスポンスの型
└─ shared/
   ├─ api/                      # 業務共通の通信ロジック（11 章）
   │  ├─ customFetch.ts         # orval の mutator（fetch 本体・ベース URL・ヘッダー・タイムアウト）
   │  ├─ ApiError.ts            # エラーの共通形
   │  ├─ callApi.ts             # 業務共通ロジック（ローディング・エラー通知・結果の型）
   │  └─ useApiStatus.ts        # 通信中フラグ・エラーメッセージの共有状態（Pinia）
   ├─ rules.ts
   └─ types.ts

openapi/
└─ openapi.yaml                 # API 定義（orval の入力）
orval.config.ts                 # orval の設定
```

ルール:

- 業務を追加するときは `features/<業務名>/` をコピーして作り、`router/routes.ts` と `menuItems.ts` に登録するだけで済む形にする。
- `features/A` から `features/B` を import しない（共通化したいものは `components/` `composables/` `shared/` へ）。

---

## 3. 画面遷移とルーティング

```
/                          → App（最初の画面: アプリ名・開始ボタン等）
 └─ /home                  → Home（メニュー画面）
     └─ /customer/search        → 検索
         └─ /customer/list      → 一覧（カード）
             └─ /customer/:id   → 詳細
```

| パス | name | 画面 |
| --- | --- | --- |
| `/` | `start` | AppStartPage（App。最初の画面） |
| `/home` | `home` | HomePage（メニュー） |
| `/<業務>/search` | `<業務>-search` | 検索 |
| `/<業務>/list` | `<業務>-list` | 一覧 |
| `/<業務>/:id` | `<業務>-detail` | 詳細 |

- 画面コンポーネントは `() => import(...)` の遅延読み込み。
- 遷移は必ず `name` 指定（`router.push({ name: 'customer-list' })`）。パス文字列の直書きはしない。
- 「戻る」は `router.back()`。履歴がない（直接開いた）場合は親画面へ `push` する（`PageLayout.ts` で共通化）。
- 履歴モード: **Capacitor でネイティブアプリ化する前提のため `createWebHashHistory`** を使う（ブラウザでの開発時もそのまま動く）。
- `App.vue`（Vue のルートコンポーネント）と「App 画面」（`AppStartPage`、最初に表示する画面）は別物。App 画面からは `router.replace({ name: 'home' })` で Home に進み、Home で端末の戻るを押しても App 画面に戻らないようにする。

```ts
// src/features/customer/routes.ts
import type { RouteRecordRaw } from 'vue-router'

export const customerRoutes: RouteRecordRaw[] = [
  {
    path: '/customer/search',
    name: 'customer-search',
    component: () => import('./search/CustomerSearchPage.vue'),
    meta: { title: '顧客検索', parent: 'home' },
  },
  {
    path: '/customer/list',
    name: 'customer-list',
    component: () => import('./list/CustomerListPage.vue'),
    meta: { title: '顧客一覧', parent: 'customer-search' },
  },
  {
    path: '/customer/:id',
    name: 'customer-detail',
    component: () => import('./detail/CustomerDetailPage.vue'),
    props: true,
    meta: { title: '顧客詳細', parent: 'customer-list' },
  },
]
```

`meta.parent` は「履歴がないときの戻り先」に使う。

---

## 4. 共通レイアウト（header / main / footer）の継承方式

Vue にはクラス継承がないため、**「共通レイアウトコンポーネントで各画面をラップし、スロットで差し込む」** 方式を採用する。

### 4.1 構造

```
<v-app>                       ← App.vue（1 つだけ）
  <PageLayout>                ← 各画面がこれでラップする
    #header  → <v-app-bar>    （既定: 戻るボタン + タイトル）
    #default → <v-main>       （画面本体）
    #footer  → <v-footer app> （ボタン類。スロットが空なら出さない）
  </PageLayout>
</v-app>
```

- `v-app-bar` / `v-main` / `v-footer app` は Vuetify のレイアウトシステムに従い、ヘッダー・フッターの高さ分だけ main が自動で余白を取る。
- ヘッダーは既定実装を持つ。画面ごとに変えたいときだけ `#header` を上書き、右側にボタンを足したいだけなら `#actions` スロットを使う。
- フッターは画面ごとに中身が違う（検索ボタン、件数表示など）ので `#footer` で差し込む。

### 4.2 PageLayout の props / slots

| 種別 | 名前 | 内容 |
| --- | --- | --- |
| props | `title` | ヘッダーのタイトル。省略時は `route.meta.title` |
| props | `showBack` | 戻るボタン表示（既定 `true`。App 画面・Home は `false`） |
| props | `loading` | `true` でヘッダー下に進捗バー |
| slot | `header` | ヘッダー全体の差し替え |
| slot | `actions` | 既定ヘッダーの右側ボタン |
| slot | `default` | main 領域 |
| slot | `footer` | フッター |

### 4.3 実装イメージ

```vue
<!-- src/layouts/PageLayout.vue -->
<script setup lang="ts">
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import { usePageLayout, type PageLayoutProps } from './PageLayout'

const props = withDefaults(defineProps<PageLayoutProps>(), { showBack: true, loading: false })
const { pageTitle, goBack } = usePageLayout(props)
</script>

<template>
  <slot name="header">
    <v-app-bar color="primary" density="comfortable">
      <template v-if="showBack" #prepend>
        <BaseIconButton icon="mdi-arrow-left" @click="goBack" />
      </template>
      <v-app-bar-title>{{ pageTitle }}</v-app-bar-title>
      <template #append>
        <slot name="actions" />
      </template>
      <v-progress-linear :active="loading" indeterminate absolute location="bottom" />
    </v-app-bar>
  </slot>

  <v-main>
    <v-container class="pa-4">
      <slot />
    </v-container>
  </v-main>

  <v-footer v-if="$slots.footer" app class="pa-2">
    <slot name="footer" />
  </v-footer>
</template>
```

```ts
// src/layouts/PageLayout.ts
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export interface PageLayoutProps {
  title?: string
  showBack?: boolean
  loading?: boolean
}

export function usePageLayout(props: PageLayoutProps) {
  const route = useRoute()
  const router = useRouter()

  const pageTitle = computed(() => props.title ?? (route.meta.title as string | undefined) ?? '')

  function goBack() {
    if (window.history.state?.back) {
      router.back()
    } else if (route.meta.parent) {
      router.push({ name: route.meta.parent as string })
    } else {
      router.push({ name: 'home' })
    }
  }

  return { pageTitle, goBack }
}
```

### 4.4 注意点

- 1 画面に `PageLayout` は 1 つだけ。画面の中でさらに `v-app-bar` を置かない。
- App 画面は全画面表示にしたいので `PageLayout` を使わず `v-main` だけで作ってよい（例外はこの 1 画面のみ）。
- ページ遷移アニメーションを付ける場合は `<router-view v-slot>` + `<v-fade-transition mode="out-in">` とし、新旧 2 画面のレイアウトが同時に存在しないようにする。

---

### 4.5 スマホサイズのレイアウト

当面は画面レイアウトの作成が目的なので、**スマホ縦画面（幅 360〜430px、基準は 390×844）** で作る。

- 開発中はブラウザの開発者ツールのデバイスモード（iPhone 14 / Pixel 7 相当）で確認する。
- PC のブラウザで普通に開いても崩れないよう、`App.vue` で全体の幅を最大 430px に固定して中央に表示する（この幅指定がアプリ全体で唯一の独自スタイル）。実装時に `v-app-bar` / `v-footer` もこの幅に収まることを確認する。
- レイアウトは 1 カラム前提。`v-row` / `v-col` は `cols="12"` を基本にし、横並びはボタン 2 つ程度まで。
- タップしやすさのため、ボタンは `block` か高さ `size="large"`、リストやカードは 1 項目 48px 以上を目安にする。
- Capacitor 化の際は、ステータスバー分の余白（safe-area）をその時点で対応する。

## 5. 画面と .ts の分離規約

### 5.1 方式

**`.vue` はテンプレートと「つなぎ」だけ、ロジックはすべて同名の `.ts` に書く。**

- `.ts` は `use<画面名>()` を 1 つ export し、テンプレートで使う値・関数を返す。
- `.vue` の `<script setup>` には以下だけを書く:
  1. `defineProps` / `defineEmits` / `defineModel`（SFC 専用マクロのため `.ts` に移せない）
  2. `use<画面名>(props)` の呼び出しと分割代入
- `<style>` は原則書かない。

> 別案として `<script lang="ts" src="./Xxx.ts">` で `defineComponent` を丸ごと外出しする方法もあるが、`<script setup>` が使えず型推論・記述量の面で不利なため採用しない。

### 5.2 .ts 側の書き方（順序を統一）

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
- `.ts` は Vue と vue-router / pinia 以外の UI 依存を持たない → 単体テスト（Vitest）しやすい。

---

## 6. 状態管理（Pinia）

- 業務ごとに 1 ストア（`features/<業務>/store.ts`、`use<業務>Store`）。Setup Store 形式で書く。
- ストアに持つもの: **検索条件、検索結果（一覧）、選択中の詳細**。
  → 一覧から検索に戻っても条件が残り、詳細から一覧に戻っても再検索しない（Android アプリらしい挙動）。
- 画面ローカルな状態（ダイアログ開閉、フォームのバリデーション状態など）は画面の `.ts` の `ref` で持つ。
- メニューから業務に入り直したときは `store.$reset()` 相当の `reset()` で初期化する。

```ts
// src/features/customer/store.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CustomerCondition, CustomerRow } from './types'
import { searchCustomers } from './api'

const emptyCondition = (): CustomerCondition => ({ name: '', kana: '', area: null, activeOnly: false })

export const useCustomerStore = defineStore('customer', () => {
  const condition = ref<CustomerCondition>(emptyCondition())
  const rows = ref<CustomerRow[]>([])
  const loading = ref(false)

  async function search() {
    loading.value = true
    try {
      const result = await searchCustomers(condition.value)
      if (result.ok) rows.value = result.data
      return result.ok
    } finally {
      loading.value = false
    }
  }

  function reset() {
    condition.value = emptyCondition()
    rows.value = []
  }

  return { condition, rows, loading, search, reset }
})
```

---

## 7. 命名規約

| 対象 | 規約 | 例 |
| --- | --- | --- |
| 画面コンポーネント | PascalCase + `Page` | `CustomerSearchPage.vue` |
| 画面のスクリプト | 画面と同名 `.ts` | `CustomerSearchPage.ts` |
| 画面の composable | `use` + 画面名 | `useCustomerSearchPage` |
| レイアウト | PascalCase + `Layout` | `PageLayout.vue` |
| Vuetify ラッパー | `Base` + 役割（`components/base/`） | `BaseButton.vue`, `BaseSelect.vue` |
| 共通部品 | PascalCase、2 語以上 | `CardList.vue` |
| 共通 composable | `use` + 機能 | `useLoading.ts` |
| ストア | `use<業務>Store` / id は業務名 | `useCustomerStore` / `'customer'` |
| ルート name | `<業務>-<画面種別>`（kebab-case） | `customer-search` |
| URL | 業務名は kebab-case 英小文字 | `/customer/search` |
| 型 | PascalCase。検索条件 `XxxCondition`、一覧行 `XxxRow`、詳細 `XxxDetail` | `CustomerRow` |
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
| `BaseConfirmDialog` | `v-dialog` + `v-card` | `title`, `message` | 確認ダイアログ |
| `BaseSnackbar` | `v-snackbar` | `type: 'success' \| 'error'` | 通知 |

日付入力など、必要になった部品はその時点で `Base〜` を追加する。

### 8.3 直接使ってよい Vuetify 部品

ラップしなくてよいのは**レイアウト・構造用**の部品だけ:
`v-container` `v-row` `v-col` `v-spacer` `v-divider` `v-form` `v-main` `v-card`（表示枠として）`v-list` / `v-list-item`（表示用）`v-alert` `v-progress-linear` `v-icon`

`PageLayout` と `CardList` の内部では Vuetify 部品を直接使ってよい（これら自体が共通部品のため）。

### 8.4 ラッパーの作り方

- `v-model` は `defineModel()` で受ける。
- 見た目の固定値（`variant`, `density`, `color`, `size` 等）はラッパー内で指定する。
- 独自 props 以外の属性（`label`, `rules`, `disabled`, `loading`, イベントなど）は `$attrs` でそのまま Vuetify 部品に渡す（`inheritAttrs` は既定のまま）。
- スロットも全部そのまま渡す。
- ラッパーにロジック（`kind` → 色の変換など）がある場合は画面と同じく同名 `.ts`（`useBaseButton()`）に書く。ただ渡すだけのラッパーは `.vue` のみでよい。

```vue
<!-- src/components/base/BaseButton.vue -->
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
// src/components/base/BaseButton.ts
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
<!-- src/components/base/BaseSelect.vue -->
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
| 検索 | `v-form` + `BaseTextField` / `BaseSelect` / `BaseSwitch` 等 | `BaseButton`「クリア」「検索」 |
| 一覧 | 共通部品 `CardList`（`v-card` を縦に並べる。10 章） | 件数表示 |
| 詳細 | `v-card` + `v-list`（項目名: 値） | `BaseButton`「編集」等（必要に応じて） |
| 共通 | 確認は `BaseConfirmDialog`、通知は `BaseSnackbar`、読み込み中は `PageLayout` の `loading` | |

- 入力チェックは Vuetify の `rules` で書き、ルール関数は `shared/rules.ts` に集約する。

---

## 9. サンプル雛形（顧客業務の検索画面）

```vue
<!-- src/features/customer/search/CustomerSearchPage.vue -->
<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import BaseSwitch from '@/components/base/BaseSwitch.vue'
import BaseTextField from '@/components/base/BaseTextField.vue'
import { useCustomerSearchPage } from './CustomerSearchPage'

const { form, condition, areas, rules, onClear, onSearch, loading } = useCustomerSearchPage()
</script>

<template>
  <PageLayout :loading="loading">
    <v-form ref="form" @submit.prevent="onSearch">
      <BaseTextField v-model="condition.name" label="氏名" :rules="[rules.maxLength(50)]" />
      <BaseTextField v-model="condition.kana" label="カナ" />
      <BaseSelect v-model="condition.area" label="地域" :options="areas" clearable />
      <BaseSwitch v-model="condition.activeOnly" label="取引中のみ" />
    </v-form>

    <template #footer>
      <v-row dense>
        <v-col><BaseButton kind="secondary" block @click="onClear">クリア</BaseButton></v-col>
        <v-col><BaseButton block :loading="loading" @click="onSearch">検索</BaseButton></v-col>
      </v-row>
    </template>
  </PageLayout>
</template>
```

```ts
// src/features/customer/search/CustomerSearchPage.ts
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import { useCustomerStore } from '../store'
import { rules } from '@/shared/rules'

export function useCustomerSearchPage() {
  // 1. 依存
  const router = useRouter()
  const store = useCustomerStore()
  const { condition, loading } = storeToRefs(store)

  // 2. 状態
  const form = ref<VForm>()
  const areas = ['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州'].map((a) => ({ title: a, value: a }))

  // 4. 関数
  function onClear() {
    store.reset()
  }

  async function onSearch() {
    const { valid } = (await form.value?.validate()) ?? { valid: false }
    if (!valid) return
    const ok = await store.search()
    if (ok) router.push({ name: 'customer-list' })
  }

  // 6. return
  return { form, condition, areas, rules, onClear, onSearch, loading }
}
```

一覧・詳細も同じ形（`.vue` は `PageLayout` でラップ＋`useXxxPage()` 呼び出し、`.ts` にロジック）で作る。一覧は 10 章、通信は 11 章を参照。

---

## 10. 一覧画面（カード型）

一覧は全業務で共通部品 `CardList` を使う。**どの項目をカードに出すかは画面ごとの定義配列で指定**し、カードを押すと詳細画面へ遷移する。

### 10.1 表示項目の定義

```ts
// src/components/CardList.ts（型の部分）
export interface CardField<T> {
  key: keyof T & string          // 表示する項目
  label: string                  // 項目名
  format?: (value: T[keyof T], item: T) => string  // 表示形式（日付・金額など）
  role?: 'title' | 'subtitle'    // カードの見出しに使う項目（省略時は本文に「項目名: 値」で表示）
}
```

```ts
// src/features/customer/list/listFields.ts
import type { CardField } from '@/components/CardList'
import type { CustomerRow } from '../types'

export const customerListFields: CardField<CustomerRow>[] = [
  { key: 'name', label: '氏名', role: 'title' },
  { key: 'kana', label: 'カナ', role: 'subtitle' },
  { key: 'area', label: '地域' },
  { key: 'phone', label: '電話番号' },
  { key: 'lastVisit', label: '最終来店日', format: (v) => (v ? String(v).replaceAll('-', '/') : '-') },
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
- 0 件のときは「該当するデータがありません」を `v-alert` で表示。
- 件数が多い場合は `v-infinite-scroll` で追加読み込みに対応できる形にしておく（初版は全件表示）。

### 10.3 CardList の props / emits

| 種別 | 名前 | 内容 |
| --- | --- | --- |
| props | `items` | 表示するデータ配列 |
| props | `fields` | 表示項目の定義（10.1） |
| props | `itemKey` | 1 件を識別する項目名（例 `'id'`） |
| emits | `select` | カード押下時。押されたデータ 1 件を渡す |

### 10.4 一覧画面の雛形

```vue
<!-- src/features/customer/list/CustomerListPage.vue -->
<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import CardList from '@/components/CardList.vue'
import { useCustomerListPage } from './CustomerListPage'

const { rows, fields, onSelect } = useCustomerListPage()
</script>

<template>
  <PageLayout>
    <CardList :items="rows" :fields="fields" item-key="id" @select="onSelect" />
    <template #footer>
      <span class="text-body-2">{{ rows.length }} 件</span>
    </template>
  </PageLayout>
</template>
```

```ts
// src/features/customer/list/CustomerListPage.ts
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useCustomerStore } from '../store'
import { customerListFields } from './listFields'
import type { CustomerRow } from '../types'

export function useCustomerListPage() {
  const router = useRouter()
  const { rows } = storeToRefs(useCustomerStore())

  function onSelect(item: CustomerRow) {
    router.push({ name: 'customer-detail', params: { id: item.id } })
  }

  return { rows, fields: customerListFields, onSelect }
}
```

`CardList.vue` は汎用部品なので `<script setup lang="ts" generic="T">` で型引数を受け、ロジック（項目の振り分け、値の整形）は `CardList.ts` の `useCardList(props)` に置く。

## 11. 通信（orval 生成クライアント＋業務共通ロジック）

### 11.1 方針

- API は OpenAPI 定義（`openapi/openapi.yaml`）を正とし、**orval で通信クライアントを自動生成**する。手書きの fetch 呼び出しは書かない。
- 生成クライアントは**業務共通の通信ロジック `callApi()` からだけ**呼び出す。ローディング表示、エラー通知、結果の型を全業務で揃えるため。
- 画面 `.ts` とストアは生成コードを import しない。

### 11.2 呼び出しの層

```
画面 .ts（useXxxPage）
  ↓ 画面用の型だけを扱う
業務ストア（features/<業務>/store.ts）
  ↓
業務 API（features/<業務>/api.ts）        … 条件 → リクエスト、レスポンス → 画面用の型 の変換
  ↓ callApi(() => 生成関数(...))
業務共通の通信ロジック（shared/api/callApi.ts） … ローディング、エラー通知、結果を { ok, data } / { ok, error } で返す
  ↓
orval 生成クライアント（api/generated/）     … 自動生成。編集禁止
  ↓
customFetch（shared/api/customFetch.ts）    … fetch 本体。ベース URL、共通ヘッダー、タイムアウト、エラー変換
```

| 層 | import してよいもの |
| --- | --- |
| 画面 `.ts` | 業務ストア、`features/<業務>/types.ts` |
| 業務ストア | 業務 API、`types.ts` |
| 業務 API | `callApi`、生成関数、生成モデル型、`types.ts` |
| `callApi` / `customFetch` | 生成コードには依存しない（全業務共通） |

### 11.3 orval の設定

```ts
// orval.config.ts
import { defineConfig } from 'orval'

export default defineConfig({
  app: {
    input: { target: './openapi/openapi.yaml' },
    output: {
      mode: 'tags-split',               // OpenAPI のタグ（≒業務）ごとにファイルを分ける
      target: './src/api/generated',
      schemas: './src/api/generated/model',
      client: 'fetch',                  // 追加ライブラリなし（axios を使わない）
      mock: true,                       // MSW モックも生成
      clean: true,
      override: {
        mutator: { path: './src/shared/api/customFetch.ts', name: 'customFetch' },
      },
    },
  },
})
```

- 生成コマンド: `npm run gen:api`（= `orval`）。`openapi.yaml` を更新したら必ず実行する。
- 生成物はコミットする（レビューで API の変更が見えるように）。ESLint・Prettier の対象からは外す。
- 生成関数・型の名前は OpenAPI の `operationId` と schema 名から決まるので、**`operationId` は `getCustomers` / `getCustomer` / `updateCustomer` のように動詞＋名詞で付ける**。

### 11.4 customFetch（orval の mutator）

生成クライアントの通信は必ずここを通る。全業務共通の「通信の下回り」を担う。

- ベース URL: `import.meta.env.VITE_API_BASE_URL`
- 共通ヘッダー: `Content-Type`、（認証方式が決まったら）認証トークン
- タイムアウト: `AbortController` で 30 秒
- HTTP エラー・通信エラー・タイムアウトを `ApiError`（`status`, `code`, `message`）に変換して throw

```ts
// src/shared/api/customFetch.ts（イメージ。関数の形は採用する orval のバージョンに合わせる）
import { ApiError } from './ApiError'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
const TIMEOUT_MS = 30_000

export async function customFetch<T>(url: string, init: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(BASE_URL + url, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
      signal: init.signal ?? controller.signal,
    })
    const body = res.status === 204 ? undefined : await res.json().catch(() => undefined)
    if (!res.ok) throw ApiError.fromResponse(res.status, body)
    return { data: body, status: res.status, headers: res.headers } as T
  } catch (e) {
    throw ApiError.from(e)              // ネットワーク断・タイムアウトも ApiError に揃える
  } finally {
    clearTimeout(timer)
  }
}
```

### 11.5 callApi（業務共通の通信ロジック）

業務 API から生成関数を呼ぶときの共通入口。

- 通信中は共通の通信中フラグ（`useApiStatus`）を立てる → `PageLayout` のプログレスバーに反映
- `ApiError` を受けたらメッセージを決めて `BaseSnackbar` で通知（401 → 再ログイン案内、5xx → 「時間をおいて再度お試しください」など、ステータス別の文言はここで一元管理）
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

### 11.6 業務 API（features/<業務>/api.ts）

```ts
// src/features/customer/api.ts
import { callApi, type ApiResult } from '@/shared/api/callApi'
import { getCustomers } from '@/api/generated/customer/customer'
import type { CustomerCondition, CustomerRow } from './types'

export async function searchCustomers(cond: CustomerCondition): Promise<ApiResult<CustomerRow[]>> {
  const result = await callApi(() =>
    getCustomers({
      name: cond.name || undefined,
      kana: cond.kana || undefined,
      area: cond.area ?? undefined,
      activeOnly: cond.activeOnly,
    }),
  )
  if (!result.ok) return result
  return { ok: true, data: result.data.items.map(toRow) }
}

// レスポンス（生成モデル）→ 画面用の型。項目名の違いや表示用の整形はここで吸収する
function toRow(dto: { id: string; name: string; kana: string; area: string; phone?: string; lastVisitDate?: string }): CustomerRow {
  return { id: dto.id, name: dto.name, kana: dto.kana, area: dto.area, phone: dto.phone ?? '', lastVisit: dto.lastVisitDate ?? null }
}
```

- 画面用の型（`features/<業務>/types.ts`）とレスポンスの型（生成モデル）は分ける。API の項目名が変わっても画面側を直さずに済むようにするため。項目がまったく同じなら生成モデルを `types.ts` から re-export してもよい。

### 11.7 モック（実 API ができるまで）

- orval が生成する MSW ハンドラー（`*.msw.ts`）を使う。`.env.development` で `VITE_USE_MOCK=true` のときだけ `main.ts` で MSW を起動する。
- 固定のデータを返したい場合は、生成ハンドラーを上書きするハンドラーを `src/mocks/` に置く（生成物は編集しない）。
- 本番ビルドには MSW を含めない。

---

## 12. 開発ルール（その他）

- `npm run type-check`（vue-tsc）と `npm run lint` が通ることを PR の条件にする。
- 実 API ができるまでは orval 生成の MSW モックで画面を作る（11.7）。
- `openapi/openapi.yaml` を変えたら `npm run gen:api` を実行し、生成物も同じ PR に含める。
- 画面 `.ts` の単体テストは Vitest（必要になった時点で導入）。

---

## 13. 決定事項と未決事項

決定（2026-12-17 確認）:

- 「App」は最初に表示する画面。そこから Home（＝メニュー画面）へ遷移する。
- 最終的には Capacitor でネイティブアプリ化する。当面は画面レイアウトのみ、スマホサイズで作る。
- 一覧はカード型。表示項目は任意に指定でき、カード押下で詳細へ遷移する。
- 画面に置く UI 部品（ボタン・トグル・プルダウン等）は Vuetify 部品をラップした `Base〜` コンポーネントを使う。

- App 画面はアプリ名と開始ボタンのみ。押下でメニュー（Home）へ遷移する（ログイン等は置かない）。
- 通信は業務共通ロジック（`callApi`）を経由し、そこから orval で自動生成した通信クライアントを呼び出す。

未決:

1. 実 API の認証方式（`customFetch` の共通ヘッダーに反映する）。
2. OpenAPI 定義（`openapi.yaml`）を誰がどこで管理するか（このリポジトリに置くか、API 側のリポジトリから取得するか）。
