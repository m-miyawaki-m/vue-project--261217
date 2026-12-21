# 読み取り: 「確定」

**概要**: 一覧をストアに置いて呼び出し元へ戻る。呼び出し元は `useScanResult()` で自分宛て（`target` 一致）の結果を受け取る。

**前提**: 一覧が 1 件以上で、読み取り中でない（それ以外は無効）。呼び出し元が `link` を指定していない（指定時は [to-link.md](to-link.md)）。

**関係する関数**
- `useScanPage().onConfirm`（`src/features/scan/composables/useScanPage.ts`）
- `useScanStore().setResult`、`useScanResult()`（`src/shared/scan/useScan.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useScanPage()
  participant SS as ストア<br>useScanStore
  participant R as ルーター
  participant C as 呼び出し元の画面<br>useScanResult

  U->>PF: 「確定」を押す
  PF->>L: onConfirm()
  L->>SS: setResult({ target: request.target, items })
  L->>R: router.back()
  Note over R: 離脱時の処理（leave.md）→ 呼び出し元を作り直す
  R->>C: 呼び出し元の画面を表示
  C->>SS: watch(result)（immediate）、target が一致
  C->>SS: setResult(null)
  C-->>U: 入力欄に値が入る（例: customer-search/scan-result.md）
```

**例外・分岐**
- URL を直接開いて履歴がない場合、`router.back()` では戻れない（業務の画面から開く前提）。
