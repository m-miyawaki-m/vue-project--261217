# 顧客検索: 初期表示

**概要**: URL のクエリから検索条件を戻してモデルを作る。メニューから来たときはクエリがないので未入力、一覧の「検索」で戻ったときは前の条件が入る。

**前提**: `customer-search` へ遷移した。

**関係する関数**
- `useCustomerSearchPage()`（`src/features/customer/composables/useCustomerSearchPage.ts`）
- `conditionFromQuery()`（`src/features/customer/condition.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant F as 子の部品<br>CustomerConditionForm

  V->>L: useCustomerSearchPage()
  L->>L: model = { condition: conditionFromQuery(route.query), openGroups: ['basic'] }
  V->>F: v-model="model.condition" / v-model:open-groups="model.openGroups"
  F-->>U: 基本条件だけ開いたアコーディオン（入力欄は Base〜 に v-model）
```
