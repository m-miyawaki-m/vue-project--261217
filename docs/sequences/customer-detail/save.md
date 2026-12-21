# 顧客詳細: 「保存」

**概要**: 入力チェック → 保存 → 更新後の詳細をストアへ → 「保存しました」→ 表示モードへ。失敗したら入力を残して編集モードのまま。

**前提**: 編集モードで変更がある（`isDirty`。変更がなければボタンは無効）。

**関係する関数**
- `useCustomerDetailPage().onSave` / `backToView`（`src/features/customer/composables/useCustomerDetailPage.ts`）
- `saveCustomerDetail()` → `loadMasters()`・`toDetailView()`（`src/features/customer/api.ts`）
- `updateCustomer()`（`src/api/client/customer.ts`）
- `useCustomerStore().setDetail`、`useNotify().success`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant V as 画面<br>customer/pages/detail
  participant S as ストア<br>useCustomerStore
  participant A as 業務API<br>customer/api.ts
  participant C as callApi
  participant M as 通信メソッド<br>updateCustomer
  participant N as 通知<br>notifyStore

  U->>PF: 「保存」を押す
  PF->>L: onSave()
  opt saving 中・form や input がない
    L-->>PF: return
  end
  L->>V: form.validate()（次回訪問日=日付、メモ=200 文字以内）
  alt 入力チェック NG
    V-->>U: エラー表示（編集モードのまま）
  else OK
    L->>L: saving = true（保存ボタンがローディング）
    L->>A: saveCustomerDetail(id, input)
    par マスタ
      A->>A: loadMasters()（キャッシュ）
    and 更新
      A->>C: callApi(() => updateCustomer(id, body))
      Note over A: status null → ''、日付 '/' → '-'
      C->>M: updateCustomer(id, body)
      M-->>C: 更新後の CustomerDto
      C-->>A: { ok: true }
    end
    A->>A: toDetailView(dto, masters)
    A-->>L: { ok: true, data }
    L->>L: saving = false
    L->>S: setDetail(data)
    L->>N: success('保存しました')
    N-->>U: スナックバー
    L->>L: backToView()（mode = 'view'、input・original = null）
    V-->>U: 更新後の値で表示モード
  end
```

**例外・分岐**
- 通信エラー: `callApi` が通知（[共通: 通信](../common/call-api.md)）。`saving = false` にして `return`。入力は残り、編集モードのまま再度保存できる。
