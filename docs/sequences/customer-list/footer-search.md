# 顧客一覧: 「検索」（フッター）

**概要**: 今の条件（URL のクエリ）を付けて検索画面へ戻る。検索画面はクエリから条件を戻すので、入力が残る。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant F as フッター<br>FooterNav
  participant R as ルーター

  U->>F: 「検索」
  F->>R: :to="{ name: 'customer-search', query: $route.query }"
  R-->>U: 顧客検索（customer-search/mounted.md）
```
