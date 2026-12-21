# 顧客詳細: 「元に戻す」

**概要**: 入力欄を編集開始時の値（`original`）に戻す。編集モードのまま。

**前提**: 編集モードで変更がある（なければボタンは無効）。

**関係する関数**
- `useCustomerDetailPage().onRevert`（`src/features/customer/composables/useCustomerDetailPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant V as 画面<br>customer/pages/detail

  U->>PF: 「元に戻す」を押す
  PF->>L: onRevert()
  alt original がない
    L-->>PF: return
  else
    L->>L: input = structuredClone(original)
    L->>V: form.resetValidation()
    L-->>V: isDirty = false → 「元に戻す」「保存」が無効に
    V-->>U: 編集開始時の値（エラー表示なし）
  end
```

**例外・分岐**
- 確認ダイアログは出さない。
