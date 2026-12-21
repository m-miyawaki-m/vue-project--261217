# 顧客詳細: 「電話」

**概要**: 電話番号があれば `tel:` で発信画面を開く。未登録（'-'）ならボタンは無効。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant L as 画面ロジック<br>useCustomerDetailPage()

  U->>L: フッター「電話」→ onCall()
  L->>L: window.location.href = 'tel:' + phone
  L-->>U: 端末の発信画面
```
