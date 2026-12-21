# 読み取り: 「読み取り」（バーコード／QR／文字）

**概要**: 押すたびに 1 回読む。読めた値を一覧に足す（`multiple` でなければ置き換え、同じ値は重複させない）。読めなければ「読み取れませんでした」。

**前提**: RFID 以外のモード。デバイスが使える（`deviceError` なし）。

**関係する関数**
- `useScanPage().onScan` / `addItem`（`src/features/scan/composables/useScanPage.ts`）
- `getEngine()`（`src/shared/scan/engines/index.ts`）、`barcodeEngine` / `qrEngine` / `ocrEngine` の `scan()`（`normalizeFormat`・`normalizeOcrText`）
- `getDevice()` → `device.scan(mode)`（mock は 800ms 後にサンプルを順に返す）
- `addScanItem()`（`src/shared/scan/scanItems.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useScanPage()
  participant E as エンジン<br>barcode/qr/ocr
  participant GD as getDevice
  participant Dev as デバイス
  participant N as 通知<br>notifyStore

  U->>PF: 「読み取り」を押す
  PF->>L: onScan()
  L->>L: engine = getEngine(mode)
  L->>L: scanning = true（ボタンがローディング、確定・モード切替は無効）
  L->>E: engine.scan()
  E->>GD: getDevice(mode)
  GD-->>E: device
  E->>Dev: device.scan(mode)
  Dev-->>E: ScanItem または null
  E->>E: 値の整形（trim・種類名の統一・OCR の改行や連続空白をまとめる）
  alt 読めた
    E-->>L: item
    L->>L: addItem(item) → addScanItem(items, item, multiple)
    L-->>U: 一覧に追加（multiple でなければ 1 件を置き換え）
  else 読めない（null、OCR で空）
    E-->>L: null
    L->>N: info('読み取れませんでした')
  else 失敗（例外）
    E-->>L: throw
    L->>N: error(メッセージ または '読み取りに失敗しました')
  end
  L->>L: scanning = false
```

**例外・分岐**
- `multiple` のとき、同じモード・同じ値はすでにあれば足さない（`isSameItem`）。新しいものは先頭に入る。
