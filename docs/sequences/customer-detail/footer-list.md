# 顧客詳細: 「一覧」（フッター）

**概要**: FooterNav の `to` で一覧へ進む（条件なし＝全件）。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant F as フッター<br>FooterNav
  participant R as ルーター

  U->>F: 「一覧」
  F->>R: :to="{ name: 'customer-list' }"
  R-->>U: 顧客一覧（customer-list/show.md）
```
