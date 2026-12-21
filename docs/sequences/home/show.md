# Home: 初期表示

**概要**: 固定のメニュー定義（`menuItems`）をカードで並べるだけ。通信しない。

**前提**: App 画面の「開始」、またはフッターの「ホーム」から来た。

**関係する関数**
- `useHomePage()`（`src/features/home/composables/useHomePage.ts`）、`menuItems`（`src/features/home/menuItems.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant R as ルーター
  participant V as 画面<br>home/pages
  participant L as 画面ロジック<br>useHomePage()

  R->>V: HomePage を表示（name: 'home'）
  V->>L: useHomePage()
  L-->>V: { menuItems, onSelect }
  V-->>U: MainLayout（戻るなし・フッターなし）に業務のカードを並べる
```

**例外・分岐**
- 業務の画面から来た場合、ルーターの `beforeEach` で業務のストアが reset 済み（[共通: ストアの reset](../common/feature-reset.md)）。
