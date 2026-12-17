# 設計方針書（Vue 3 + Vuetify 3 + Vite）

## 0. 概要（先に結論）

| 項目 | 方針 |
| --- | --- |
| 基盤 | Vite + Vue 3（`<script setup lang="ts">`）+ Vuetify 3（3.13 系に固定）+ TypeScript |
| UI 部品 | **Vuetify のコンポーネントのみ**。独自 CSS・他 UI ライブラリは原則禁止（Vuetify のユーティリティクラスで調整） |
| 画面遷移 | `App → Home → Menu → 業務（検索 → 一覧 → 詳細）`。vue-router で業務ごとに 3 ルート |
| スクリプト分離 | 画面 `Xxx.vue` と同名の `Xxx.ts` を 1 対 1 で置き、ロジックは `useXxx()` 関数として `.ts` に書く。`.vue` 側はマクロ（`defineProps` 等）と `useXxx()` 呼び出しだけ |
| レイアウト継承 | 共通レイアウト `PageLayout.vue`（header / main / footer の 3 スロット）で各画面を**ラップ**する方式。既定のヘッダー（戻る＋タイトル）を持ち、必要な画面だけスロットで上書き |
| 状態管理 | Pinia。業務ごとに 1 ストア（検索条件・検索結果を保持し、一覧→検索に戻っても条件が残る） |
| API | `fetch` の薄いラッパー＋業務ごとの `api.ts`。モックに差し替え可能な形 |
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

「Vuetify の部品以外使わない」の解釈:

- **OK**: Vuetify コンポーネント、Vuetify ユーティリティクラス（`d-flex`, `pa-4`, `text-h6` 等）、Vuetify テーマ、MDI アイコン
- **OK（UI 以外）**: vue-router、pinia、日付等のユーティリティ関数
- **NG**: 他の UI コンポーネントライブラリ、生の `<button>` `<input>` `<table>` 等で UI を組むこと、画面ごとの独自 CSS（`<style>` は原則書かない）

---

## 2. ディレクトリ構成

```
src/
├─ main.ts                      # createApp + vuetify + router + pinia
├─ App.vue                      # <v-app><router-view/></v-app> のみ
├─ plugins/
│  └─ vuetify.ts                # テーマ・既定値(defaults)・アイコン設定
├─ router/
│  ├─ index.ts                  # createRouter
│  └─ routes.ts                 # 全ルート定義（業務ルートは features から集約）
├─ layouts/
│  ├─ PageLayout.vue            # header / main / footer を持つ共通レイアウト
│  └─ PageLayout.ts             # usePageLayout()（戻る処理など）
├─ pages/                       # 業務に属さない画面
│  ├─ home/
│  │  ├─ HomePage.vue
│  │  └─ HomePage.ts
│  └─ menu/
│     ├─ MenuPage.vue
│     ├─ MenuPage.ts
│     └─ menuItems.ts           # メニュー定義（業務の追加はここに 1 行足す）
├─ features/                    # 業務単位
│  └─ customer/                 # 例: 顧客業務
│     ├─ routes.ts              # この業務の 3 ルート
│     ├─ types.ts               # 検索条件・一覧行・詳細の型
│     ├─ api.ts                 # API 呼び出し
│     ├─ store.ts               # useCustomerStore（Pinia）
│     ├─ search/
│     │  ├─ CustomerSearchPage.vue
│     │  └─ CustomerSearchPage.ts
│     ├─ list/
│     │  ├─ CustomerListPage.vue
│     │  └─ CustomerListPage.ts
│     └─ detail/
│        ├─ CustomerDetailPage.vue
│        └─ CustomerDetailPage.ts
├─ components/                  # 複数画面で使う部品（Vuetify の組み合わせのみ）
├─ composables/                 # 画面に依存しない共通ロジック（useLoading 等）
└─ shared/
   ├─ http.ts                   # fetch ラッパー
   └─ types.ts
```

ルール:

- 業務を追加するときは `features/<業務名>/` をコピーして作り、`router/routes.ts` と `menuItems.ts` に登録するだけで済む形にする。
- `features/A` から `features/B` を import しない（共通化したいものは `components/` `composables/` `shared/` へ）。

---

## 3. 画面遷移とルーティング

```
App(App.vue)
 └─ /                      → Home
     └─ /menu              → Menu
         └─ /customer/search        → 検索
             └─ /customer/list      → 一覧
                 └─ /customer/:id   → 詳細
```

| パス | name | 画面 |
| --- | --- | --- |
| `/` | `home` | HomePage |
| `/menu` | `menu` | MenuPage |
| `/<業務>/search` | `<業務>-search` | 検索 |
| `/<業務>/list` | `<業務>-list` | 一覧 |
| `/<業務>/:id` | `<業務>-detail` | 詳細 |

- 画面コンポーネントは `() => import(...)` の遅延読み込み。
- 遷移は必ず `name` 指定（`router.push({ name: 'customer-list' })`）。パス文字列の直書きはしない。
- 「戻る」は `router.back()`。履歴がない（直接開いた）場合は親画面へ `push` する（`PageLayout.ts` で共通化）。
- 履歴モード: 通常は `createWebHistory`。**将来 Capacitor 等で Android の WebView に載せる場合は `createWebHashHistory`** に切り替える（`router/index.ts` の 1 か所）。

```ts
// src/features/customer/routes.ts
import type { RouteRecordRaw } from 'vue-router'

export const customerRoutes: RouteRecordRaw[] = [
  {
    path: '/customer/search',
    name: 'customer-search',
    component: () => import('./search/CustomerSearchPage.vue'),
    meta: { title: '顧客検索', parent: 'menu' },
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
| props | `showBack` | 戻るボタン表示（既定 `true`。Home は `false`） |
| props | `loading` | `true` でヘッダー下に進捗バー |
| slot | `header` | ヘッダー全体の差し替え |
| slot | `actions` | 既定ヘッダーの右側ボタン |
| slot | `default` | main 領域 |
| slot | `footer` | フッター |

### 4.3 実装イメージ

```vue
<!-- src/layouts/PageLayout.vue -->
<script setup lang="ts">
import { usePageLayout, type PageLayoutProps } from './PageLayout'

const props = withDefaults(defineProps<PageLayoutProps>(), { showBack: true, loading: false })
const { pageTitle, goBack } = usePageLayout(props)
</script>

<template>
  <slot name="header">
    <v-app-bar color="primary" density="comfortable">
      <template v-if="showBack" #prepend>
        <v-btn icon="mdi-arrow-left" @click="goBack" />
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
- ページ遷移アニメーションを付ける場合は `<router-view v-slot>` + `<v-fade-transition mode="out-in">` とし、新旧 2 画面のレイアウトが同時に存在しないようにする。

---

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

const emptyCondition = (): CustomerCondition => ({ name: '', kana: '', area: null })

export const useCustomerStore = defineStore('customer', () => {
  const condition = ref<CustomerCondition>(emptyCondition())
  const rows = ref<CustomerRow[]>([])
  const loading = ref(false)

  async function search() {
    loading.value = true
    try {
      rows.value = await searchCustomers(condition.value)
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
| 共通部品 | PascalCase、2 語以上 | `ConfirmDialog.vue` |
| 共通 composable | `use` + 機能 | `useLoading.ts` |
| ストア | `use<業務>Store` / id は業務名 | `useCustomerStore` / `'customer'` |
| ルート name | `<業務>-<画面種別>`（kebab-case） | `customer-search` |
| URL | 業務名は kebab-case 英小文字 | `/customer/search` |
| 型 | PascalCase。検索条件 `XxxCondition`、一覧行 `XxxRow`、詳細 `XxxDetail` | `CustomerRow` |
| イベントハンドラ | `on` + 動作 | `onSearch`, `onRowClick` |
| フォルダ | kebab-case | `features/order-entry/` |

---

## 8. 画面ごとの Vuetify 部品の使い分け

| 画面 | main | footer |
| --- | --- | --- |
| Home | `v-card`（お知らせ等）、`v-btn`（メニューへ） | なし |
| Menu | `v-list` + `v-list-item`（アイコン付き）または `v-row`/`v-col` + `v-card` のタイル | なし |
| 検索 | `v-form` + `v-text-field` / `v-select` / `v-autocomplete` | `v-btn`「クリア」「検索」 |
| 一覧 | `v-list`（スマホ向け 2 行表示）または `v-data-table`（項目が多い場合） | 件数表示 |
| 詳細 | `v-card` + `v-list`（項目名: 値） | `v-btn`「編集」等（必要に応じて） |
| 共通 | 確認は `v-dialog`、通知は `v-snackbar`、読み込み中は `v-progress-linear` | |

- 見た目の既定値（`v-text-field` の `variant`、`density` 等）は `plugins/vuetify.ts` の `defaults` で一括指定し、画面ごとに書かない。
- 入力チェックは Vuetify の `rules` で書き、ルール関数は `shared/rules.ts` に集約する。

---

## 9. サンプル雛形（顧客業務の検索画面）

```vue
<!-- src/features/customer/search/CustomerSearchPage.vue -->
<script setup lang="ts">
import PageLayout from '@/layouts/PageLayout.vue'
import { useCustomerSearchPage } from './CustomerSearchPage'

const { form, condition, areas, rules, onClear, onSearch, loading } = useCustomerSearchPage()
</script>

<template>
  <PageLayout :loading="loading">
    <v-form ref="form" @submit.prevent="onSearch">
      <v-text-field v-model="condition.name" label="氏名" :rules="[rules.maxLength(50)]" />
      <v-text-field v-model="condition.kana" label="カナ" />
      <v-select v-model="condition.area" label="地域" :items="areas" clearable />
    </v-form>

    <template #footer>
      <v-row dense>
        <v-col><v-btn block variant="outlined" @click="onClear">クリア</v-btn></v-col>
        <v-col><v-btn block color="primary" :loading="loading" @click="onSearch">検索</v-btn></v-col>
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
  const areas = ['北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州']

  // 4. 関数
  function onClear() {
    store.reset()
  }

  async function onSearch() {
    const { valid } = (await form.value?.validate()) ?? { valid: false }
    if (!valid) return
    await store.search()
    router.push({ name: 'customer-list' })
  }

  // 6. return
  return { form, condition, areas, rules, onClear, onSearch, loading }
}
```

一覧・詳細も同じ形（`.vue` は `PageLayout` でラップ＋`useXxxPage()` 呼び出し、`.ts` にロジック）で作る。

---

## 10. 開発ルール（その他）

- `npm run type-check`（vue-tsc）と `npm run lint` が通ることを PR の条件にする。
- API はまず `features/<業務>/api.ts` 内のモック実装で画面を作り、後から実 API に差し替える。
- 画面 `.ts` の単体テストは Vitest（必要になった時点で導入）。

---

## 11. 未決事項（要確認）

1. 「app」の位置づけ: 起動時のスプラッシュ／ログイン画面を指すか、単なるルート（App.vue）か。本書では App.vue（ルート）として扱った。
2. Android 端末への配布形態: ブラウザ（PWA）か、Capacitor 等でネイティブアプリ化するか（→ ルーターの履歴モードに影響）。
3. 一覧の表示部品: スマホ向け `v-list` を標準とするか、`v-data-table` を標準とするか。
4. 実 API の有無と認証方式。
