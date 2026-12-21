# 顧客一覧: カードを押す

**概要**: 押したカードの顧客 ID で詳細画面へ進む。

**前提**: 一覧にカードが 1 件以上ある。

**関係する関数**
- `CardList.vue` の `emit('select', item)`
- `useCustomerListPage().onSelect`（`src/features/customer/composables/useCustomerListPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant CL as CardList
  participant V as 画面<br>customer/pages/list
  participant L as 画面ロジック<br>useCustomerListPage()
  participant R as ルーター

  U->>CL: カードを押す
  CL->>V: emit('select', item)
  V->>L: onSelect(item)
  L->>R: router.push({ name: 'customer-detail', params: { id: item.id } })
  R-->>U: 顧客詳細（customer-detail/mounted.md）
```

**例外・分岐**
- なし（通信は詳細画面の初期表示で行う）。
