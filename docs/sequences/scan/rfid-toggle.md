# 読み取り: 「読み取り」／「停止」（RFID）

**概要**: RFID は押すと連続読み取りを開始し、もう一度押す（「停止」）と止める。タグは届くたびに一覧へ追加し、同じタグはエンジンでまとめる。

**前提**: RFID モード。

**関係する関数**
- `useScanPage().onScan` → `toggleRfid` / `addItem`（`src/features/scan/composables/useScanPage.ts`）
- `rfidEngine.start` / `stop`（`src/shared/scan/engines/rfidEngine.ts`。`normalizeEpc` で EPC の表記を揃え、`seen` で重複をまとめる）
- `device.start` / `stop`（mock は 400ms ごとにランダムなタグを送る）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useScanPage()
  participant E as rfidEngine
  participant Dev as デバイス
  participant N as 通知<br>notifyStore

  U->>PF: 「読み取り」または「停止」を押す
  PF->>L: onScan() → toggleRfid()
  alt 停止中 → 開始
    L->>L: editingIndex = null、rfidRunning = true
    L-->>U: ボタンが「停止」、件数表示が「読み取り中… n 件」、確定・モード切替・削除は無効
    L->>E: start(addItem, { power: rfidPower })
    E->>Dev: getDevice('rfid') → device.start('rfid', onItem, options)
    alt 開始できた
      loop タグが届くたび
        Dev->>E: onItem(item)
        E->>E: normalizeEpc（空白なし・大文字に揃える）
        alt 初めてのタグ
          E->>L: addItem(item)
          L-->>U: 一覧に追加
        else 読み取り済みのタグ
          E-->>E: 捨てる
        end
      end
    else 開始に失敗（例外）
      E-->>L: throw
      L->>L: rfidRunning = false
      L->>N: error(メッセージ または '読み取りを開始できませんでした')
    end
  else 読み取り中 → 停止（ボタンは「停止」）
    L->>E: stop()
    E->>Dev: device.stop()
    L->>L: rfidRunning = false
    L-->>U: ボタンが「読み取り」に、確定が押せる
  end
```

**例外・分岐**
- 読み取り中に画面を離れると必ず止める（[leave.md](leave.md)）。
- 重複のまとめは開始ごとにやり直す（`seen` は start のたびに新しく作る）。一覧側でも `addScanItem` が同じ値を足さない。
