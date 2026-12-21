# 顧客詳細: 「編集」

**概要**: 表示中の顧客をコピーして `model.input` に入れる。`input` があると編集モード（タイトル「顧客詳細（編集中）」、変更できる項目が CustomerEditForm の入力欄になり、フッターがキャンセル／保存に替わる）。

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant E as 子の部品<br>CustomerEditForm

  U->>L: フッター「編集」→ onEdit()
  L->>L: model.input = { ...model.customer }
  L->>E: v-model="model.input"
  E-->>U: 状態・次回訪問日・対応メモ・通知の入力欄
```
