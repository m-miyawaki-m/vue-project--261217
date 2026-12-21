# 顧客一覧: 表示

**概要**: URL のクエリから検索条件を戻し、見本データを絞り込んでカードで出す。0 件なら CardList が「該当するデータがありません」を出す。

**関係する関数**
- `useCustomerListPage()` の `model`（computed）
- `conditionFromQuery()` / `matchesCondition()`（`src/features/customer/condition.ts`）
- `customers`（`src/features/customer/sampleData.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/list
  participant L as 画面ロジック<br>useCustomerListPage()
  participant C as CardList

  V->>L: useCustomerListPage()
  L->>L: condition = conditionFromQuery(route.query)
  L->>L: rows = customers.filter(matchesCondition)
  V->>C: :items="model.rows" :fields="model.fields"
  C-->>U: 件数とカードの一覧
```
