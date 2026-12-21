# 読み取り: 「その他」→ RFID の出力

**概要**: RFID の出力（強・中・弱）をボトムシートで選ぶ。次に開始したときから効く。

**前提**: RFID モードで、呼び出し元が `rfidPower`（初期値）を渡したときだけ「その他」が出る。読み取り中は無効。

**関係する関数**
- `useScanPage()` の `buildFooter()`（`kind: 'sheet'` の項目、`POWER_LABELS`）
- `useMainFooter().onSheetEntryClick`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター<br>useMainFooter()
  participant L as 画面ロジック<br>useScanPage()

  U->>PF: 「その他」を押す
  PF-->>U: シート「出力（現在: 強）」、選択中にチェック
  U->>PF: 「出力 中」などを押す
  PF->>PF: sheetOpen = false
  PF->>L: entry.onClick() → rfidPower = 'middle'
  L-->>PF: footerItems を作り直す（タイトル・チェックが変わる）
  Note over L: 次の toggleRfid() で start(addItem, { power: rfidPower })
```

**例外・分岐**
- 出力は画面の中だけで持つ（呼び出し元へは返さない）。
