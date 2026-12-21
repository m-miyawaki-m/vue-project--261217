# 顧客一覧: カードを押す

**概要**: CardList が押されたカードを emit し、ページがその顧客の詳細へ進む（ID は URL で渡す）。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant C as CardList
  participant L as 画面ロジック<br>useCustomerListPage()
  participant R as ルーター

  U->>C: カードを押す
  C->>L: emit('select', item) → onSelect(item)
  L->>R: router.push({ name: 'customer-detail', params: { id: item.id } })
  R-->>U: 顧客詳細（customer-detail/mounted.md）
```
