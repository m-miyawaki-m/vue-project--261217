# 顧客検索: 「検索」

**概要**: 検索条件を URL のクエリにして一覧へ進む。絞り込みは一覧で行う（PoC なので入力チェック・通信はない）。

**前提**: 検索画面を表示中。フッターの「検索」を押す。

**関係する関数**
- `useCustomerSearchPage().onSearch`
- `conditionToQuery()`（`src/features/customer/condition.ts`。入力した項目だけクエリに載せる）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant R as ルーター

  U->>V: フッター「検索」
  V->>L: onSearch()
  L->>L: conditionToQuery(model.condition)
  L->>R: router.push({ name: 'customer-list', query })
  R-->>U: 顧客一覧（customer-list/show.md）
```
