# 読み取り: 「キャンセル」

**概要**: 結果を返さずに呼び出し元へ戻る。確認ダイアログは出さない。

**前提**: 読み取り画面を表示中。

**関係する関数**
- `useScanPage().onCancel`（`src/features/scan/composables/useScanPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useScanPage()
  participant R as ルーター
  participant C as 呼び出し元の画面

  U->>PF: 「キャンセル」を押す
  PF->>L: onCancel()
  L->>R: router.back()
  Note over R: 離脱時の処理（leave.md）。RFID 読み取り中なら止める
  R->>C: 呼び出し元を表示
  C-->>U: 結果は届かない（openScan で result を null にしてあるので入力は変わらない）
```

**例外・分岐**
- 紐づけ画面の「読み取りに戻る」で来ていた場合も、`back()` で呼び出し元へ戻る（履歴は 呼び出し元 → 読み取り → 紐づけ で、紐づけから 1 つ戻った位置にいるため）。紐づけの引き継ぎは離脱時に消える。
