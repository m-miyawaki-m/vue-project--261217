# 紐づけ: 「キャンセル」

**概要**: 「紐づけを登録せずに戻りますか？」を確認し、OK なら登録せずに呼び出し元（読み取りの前の画面）まで 2 つ戻る。

**前提**: handler がある。

**関係する関数**
- `useLinkPage().onCancel`（`src/features/link/composables/useLinkPage.ts`）
- `useConfirm()`（[共通: 確認ダイアログ](../common/confirm-dialog.md)）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useLinkPage()
  participant N as 通知<br>確認ダイアログ
  participant R as ルーター

  U->>PF: 「キャンセル」を押す
  PF->>L: onCancel()
  L->>N: confirm('紐づけを登録せずに戻りますか？', { kind: 'danger', okText: '戻る' })
  alt 「戻る」
    N-->>L: true
    L->>L: finished = true
    L->>R: router.go(-2)
    Note over R: 離脱時に引き継ぎを消す（leave.md）
    R-->>U: 呼び出し元の画面（結果は届かない）
  else 「キャンセル」
    N-->>L: false
    L-->>U: 紐づけ画面のまま
  end
```

**例外・分岐**
- 一覧の値は捨てる（読み取り画面へは引き継がない）。
