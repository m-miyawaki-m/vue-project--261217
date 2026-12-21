# 読み取り: 初期表示

**概要**: クエリを `ScanRequest` に戻し、最初のモードを決める。紐づけ画面から戻ってきたときは一覧を引き継ぐ。モードに使うデバイスを選んで開き、トリガーキーを購読する。

**前提**: 業務の画面から `openScan()` で開かれた（例: [顧客コードの読み取り](../customer-search/scan-code.md)）、または紐づけ画面の「読み取りに戻る」で戻った。

**関係する関数**
- `useScanPage()`（`src/features/scan/composables/useScanPage.ts`）、`parseScanQuery()`（`src/shared/scan/useScan.ts`）
- `useScanDevice(mode, addItem)` の `select`（`watch(mode, …, { immediate: true })`）（`src/features/scan/composables/useScanDevice.ts`）
- `getDevice()`（`src/shared/scan/devices/getDevice.ts`。ブラウザでは `VITE_SCAN_DEVICE=real` でなければ `mockDevice`、Android アプリでは `VITE_SCAN_DEVICE=mock` でなければ設定どおりに実機を選ぶ）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant R as ルーター
  participant V as 画面<br>scan/pages
  participant L as 画面ロジック<br>useScanPage()
  participant SS as ストア<br>useScanStore
  participant D as useScanDevice
  participant GD as getDevice
  participant Dev as デバイス<br>mock/camera/external

  R->>V: ScanPage を表示（query 付き）
  V->>L: useScanPage()
  L->>L: request = parseScanQuery(route.query)
  Note over L: 不正なモードは除外、空なら ['barcode']
  L->>L: mode = initialMode ?? modes[0]
  alt request.link あり、かつ store.linkRequest あり（紐づけから戻った）
    L->>SS: linkItems を読む
    L->>L: items = [...linkItems]
  else
    L->>L: items = []
  end
  L->>D: useScanDevice(mode, addItem)
  D->>D: select(mode)（immediate）
  D->>GD: getDevice(mode)
  alt 使えるデバイスあり
    GD-->>D: device
    D->>Dev: device.open()（前と違うデバイスなら release してから）
    opt RFID 以外、かつ device.onTrigger あり（外部機器）
      D->>Dev: onTrigger(addItem) を購読
    end
    D-->>V: deviceLabel = '仮の読み取りで読み取り' など
  else 使えない（ScanDeviceUnavailableError）
    GD-->>D: throw
    D-->>V: deviceError = '読み取り機器が使えません（モード）'
    Note over V: 「読み取り」ボタンは無効
  end
  V-->>U: タイトル・モード切替（2 つ以上のとき）・件数・「「読み取り」を押してください」
```

**例外・分岐**
- 業務のストアは reset されない（`meta.common`。[共通: ストアの reset](../common/feature-reset.md)）。
