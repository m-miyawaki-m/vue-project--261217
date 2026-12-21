# 顧客詳細: 「キャンセル」

**概要**: 入力を捨てて表示モードに戻る（PoC なので変更ありの確認はしない）。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant L as 画面ロジック<br>useCustomerDetailPage()

  U->>L: フッター「キャンセル」→ onCancel()
  L->>L: model.input = null
  L-->>U: 表示モード（元の値のまま）
```
