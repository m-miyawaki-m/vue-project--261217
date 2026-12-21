# 共通: フッターの「ホーム」

**概要**: 一覧・詳細・検索のフッター左端の「ホーム」（`FooterHome`）。押すと Home へ移る。

**前提**: ページの `#footer` に `<FooterHome />`（`src/layouts/MainLayout/FooterHome.vue`）を置いている。

**関係する関数**
- `FooterHome`（中身は `FooterNav` の `to: { name: 'home' }`。v-btn の `to` で遷移）
- `installFeatureReset` の `beforeEach`（`src/router/featureReset.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター<br>FooterHome
  participant R as ルーター
  participant FR as featureReset<br>beforeEach
  participant S as 業務のストア

  U->>PF: 「ホーム」を押す
  PF->>R: router.push({ name: 'home' })
  R->>R: 離れる画面の onBeforeRouteLeave（あれば）
  R->>FR: beforeEach(to=home, from=業務の画面)
  Note over FR: from.meta.feature = 'customer'、to.meta.feature なし
  FR->>S: resetFeature('customer') → reset()
  R-->>U: Home を表示
```

**例外・分岐**
- 詳細画面の編集中に押した場合などは、離脱ガードで止まることがある（[顧客詳細の離脱確認](../customer-detail/leave.md)）。ただし編集モードのフッターには「ホーム」がない。
