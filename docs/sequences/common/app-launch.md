# 共通: アプリの起動

**概要**: `main.ts` がプラグインを組み込み、業務ごとの登録をしてから画面を出す。URL が未定義なら最初の画面（`start`）へ。

**前提**: なし（アプリを開いた直後）。

**関係する関数**
- `src/main.ts`（`createApp` → `use(createPinia())` → `use(router)` → `use(vuetify)` → `registerFeatures()` → `mount`）
- `registerFeatures()`（`src/features/index.ts`）→ `registerCustomerFeature()`（`src/features/customer/index.ts`）
- `registerFeatureReset()`（`src/router/featureReset.ts`）、`registerLinkHandler()`（`src/shared/link/linkHandlers.ts`）
- `installFeatureReset()`（`src/router/featureReset.ts`。ルーター作成時に `beforeEach` を登録）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant Main as main.ts
  participant F as 業務の登録<br>features/index.ts
  participant FR as featureReset
  participant LH as linkHandlers
  participant R as ルーター
  participant App as App.vue

  U->>Main: アプリを開く
  Note over R: router/index.ts の読み込み時に<br>installFeatureReset(router) で beforeEach を登録済み
  Main->>Main: createApp(App)・Pinia・router・vuetify を use
  Main->>F: registerFeatures()
  F->>F: registerCustomerFeature()
  F->>FR: registerFeatureReset('customer', 顧客ストアの reset)
  F->>LH: registerLinkHandler('customer', {idLabel, verify, save})
  Main->>App: mount('#app')
  App->>R: router-view
  alt URL が未指定・未定義のパス
    R->>R: '/:pathMatch(.*)*' → redirect { name: 'start' }
  end
  R-->>App: 該当の画面（最初は AppStartPage）
  App-->>U: 画面＋AppNotifier（通知の置き場）を表示
```

**例外・分岐**
- 画面コンポーネントは遅延読み込み（`() => import(...)`）なので、初めて開く画面はそのときにファイルを読み込む。
