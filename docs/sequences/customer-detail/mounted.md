# 顧客詳細: 初期表示

**概要**: URL の ID で見本データから顧客を探し、表示モードで出す。見つからなければ何も出さない（フッターの編集・その他は無効）。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/detail
  participant L as 画面ロジック<br>useCustomerDetailPage()

  V->>L: useCustomerDetailPage({ id })
  L->>L: model = { customer: customers.find(id), input: null }
  L-->>U: 表示モード（CustomerDetailItem で項目を並べる）
```
