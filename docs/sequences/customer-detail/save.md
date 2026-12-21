# 顧客詳細: 「保存」

**概要**: 入力を表示中の顧客（見本データ）に書き戻し、「保存しました」を出して表示モードに戻る。保存先（通信）はまだない。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant N as BaseSnackbar<br>（ページに置いたもの）

  U->>L: フッター「保存」→ onSave()
  L->>L: Object.assign(model.customer, model.input)
  L->>N: showMessage('保存しました')（message・messageOpen）
  L->>L: model.input = null
  N-->>U: 表示モードとスナックバー
```
