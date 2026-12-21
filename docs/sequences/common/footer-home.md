# 共通: フッターの「ホーム」

**概要**: 一覧・詳細・検索のフッター左端の「ホーム」（`homeItem`）。kind = nav で Home へ移る。

**前提**: 画面の `footerItems` に `homeItem`（`src/layouts/MainLayout/footerPresets.ts`）が入っている。

**関係する関数**
- `homeItem`（`src/layouts/MainLayout/footerPresets.ts`）、`useMainFooter().onItemClick`
- `installFeatureReset` の `beforeEach`（`src/router/featureReset.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター<br>useMainFooter()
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
