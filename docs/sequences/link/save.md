# 紐づけ: 「登録」

**概要**: 確認済みの ID に、読み取った値をまとめて紐づけて登録する。成功したら「紐づけました」と知らせ、呼び出し元（読み取りの前の画面）まで 2 つ戻る。

**前提**: ID が確認済み、値が 1 件以上、登録中でない（`canSave`）。

**関係する関数**
- `useLinkPage().onSave`（`src/features/link/composables/useLinkPage.ts`）
- 顧客の `save` = `linkCustomerTags()`（`src/features/customer/api.ts`）→ `linkCustomerTags`（`src/api/client/customer.ts`。import 名は `postCustomerTags`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useLinkPage()
  participant A as 業務API<br>linkCustomerTags
  participant C as callApi
  participant M as 通信メソッド<br>postCustomerTags
  participant N as 通知<br>notifyStore
  participant R as ルーター

  U->>PF: 「登録」を押す
  PF->>L: onSave()
  opt handler なし・canSave でない
    L-->>PF: return
  end
  L->>L: saving = true（登録がローディング、読み取りに戻るは無効）
  L->>A: handler.save(idValue.trim(), items)
  A->>C: callApi(() => postCustomerTags(id, { tags: items の mode・value }))
  C->>M: postCustomerTags(id, body)
  M-->>C: 成功
  C-->>A: { ok: true }
  A-->>L: { ok: true }
  L->>L: saving = false
  L->>N: success('紐づけました')
  L->>L: finished = true
  L->>R: router.go(-2)（紐づけ → 読み取り → 呼び出し元）
  Note over R: 離脱時に引き継ぎを消す（leave.md）
  R-->>U: 呼び出し元の画面
```

**例外・分岐**
- 通信エラー: `callApi` が通知し（[共通: 通信](../common/call-api.md)）、`saving = false` で画面に留まる（入力も一覧も残る）。
