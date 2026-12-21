# 顧客検索: 「クリア」

**概要**: 検索条件を初期値（すべて未入力）に戻す。開いているグループはそのまま。

**関係する関数**
- `useCustomerSearchPage().onClear` / `emptyCondition()`（`src/features/customer/condition.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()

  U->>V: フッター「クリア」
  V->>L: onClear()
  L->>L: model.condition = emptyCondition()
  L-->>U: 入力欄がすべて空になる
```
