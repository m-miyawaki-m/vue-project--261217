# 顧客詳細: 「一覧」（フッター）

**概要**: 一覧画面へ進む（nav）。一覧はストアの検索結果をそのまま出す。

**前提**: 表示モード（編集モードのフッターには「一覧」がない）。

**関係する関数**
- `useCustomerDetailPage()` の `viewFooter()`（`{ kind: 'nav', to: { name: 'customer-list' } }`）
- `useLeaveGuard()`（`src/shared/navigation/useLeaveGuard.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター<br>useMainFooter()
  participant R as ルーター
  participant G as 離脱ガード<br>useLeaveGuard
  participant V as 一覧画面

  U->>PF: 「一覧」を押す
  PF->>R: router.push({ name: 'customer-list' })
  R->>G: onBeforeRouteLeave
  G-->>R: isDirty = false（表示モード）なので true
  R->>V: 一覧を表示（customer-list/show.md）
  V-->>U: 検索結果のまま
```

**例外・分岐**
- `push` なので履歴が積まれる（「戻る」で詳細に戻る）。
