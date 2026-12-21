# 顧客詳細: 「電話」

**概要**: 電話番号があれば `tel:` で端末の発信画面を開く。

**前提**: 表示モード。電話番号が未設定（`'-'`）ならボタンは無効。

**関係する関数**
- `useCustomerDetailPage().onCall`（`src/features/customer/composables/useCustomerDetailPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant OS as 端末<br>（発信画面）

  U->>PF: 「電話」を押す
  PF->>L: onCall()
  alt phone がない・'-'
    L-->>PF: return
  else 電話番号あり
    L->>OS: window.location.href = 'tel:' + phone
    OS-->>U: 発信画面
  end
```

**例外・分岐**
- ブラウザでの開発中は、PC の設定によって何も起きないことがある。
