# 顧客詳細: 「キャンセル」（編集モード）

**概要**: 変更があれば「変更を破棄しますか？」を確認し、OK なら編集中の値を捨てて表示モードに戻る。変更がなければ確認なしで戻る。

**前提**: 編集モード。

**関係する関数**
- `useCustomerDetailPage().onCancel` / `backToView`（`src/features/customer/composables/useCustomerDetailPage.ts`）
- `useConfirm()`（[共通: 確認ダイアログ](../common/confirm-dialog.md)）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant N as 通知<br>確認ダイアログ
  participant V as 画面<br>customer/pages/detail

  U->>PF: 「キャンセル」を押す
  PF->>L: onCancel()
  alt isDirty（変更あり）
    L->>N: confirm('変更を破棄しますか？', { kind: 'danger', okText: '破棄' })
    alt 「破棄」
      N-->>L: true
      L->>L: backToView()
      V-->>U: 表示モード（変更前の値）
    else 「キャンセル」
      N-->>L: false
      L-->>V: return（編集モードのまま、入力も残る）
    end
  else 変更なし
    L->>L: backToView()
    V-->>U: 表示モード
  end
```

**例外・分岐**
- 通信はしない（ストアの詳細は編集前のまま）。
