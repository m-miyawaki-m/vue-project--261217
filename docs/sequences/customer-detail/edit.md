# 顧客詳細: 「編集」

**概要**: 表示中の値を入力欄の初期値（`input`）と比較用の元の値（`original`）にコピーし、編集モードにする。画面遷移はしない。

**前提**: 表示モードで、詳細（`view`）を取得済み（未取得ならボタンは無効）。

**関係する関数**
- `useCustomerDetailPage().onEdit`、算出 `isEditing` / `title`（ページは `isEditing` で `#footer` を編集用に入れ替える）
- `createCustomerDetailInput()`（`src/features/customer/types.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant V as 画面<br>customer/pages/detail

  U->>PF: 「編集」を押す
  PF->>L: onEdit()
  alt view が null
    L-->>PF: return
  else 取得済み
    L->>L: original = createCustomerDetailInput(view)
    L->>L: input = createCustomerDetailInput(view)
    L->>L: mode = 'edit'
    L-->>V: isEditing = true
    V-->>U: タイトル「顧客詳細（編集中）」、変更できる項目が入力欄に<br>フッターがキャンセル／元に戻す（無効）／保存（無効）に
  end
```

**例外・分岐**
- 入力を変えると `isDirty`（`input` と `original` の JSON 比較）が true になり、「元に戻す」「保存」が押せるようになる。
