# 読み取り: モードの切り替え

**概要**: モード切替（`BaseButtonToggle`）で `mode` が変わると、そのモードに使うデバイスを選び直す。必要なら開き直す。

**前提**: 呼び出し元が 2 つ以上のモードを渡している。読み取り中（`busy`）は切替が無効。

**関係する関数**
- `useScanDevice()` の `watch(mode)` → `select` / `release`（`src/features/scan/composables/useScanDevice.ts`）
- 算出 `multiple`・`scanButton`（`scanButtonOf()`）・`showPower`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>scan/pages
  participant L as 画面ロジック<br>useScanPage()
  participant D as useScanDevice
  participant GD as getDevice
  participant Dev as デバイス

  U->>V: モード（バーコード／QR／文字／RFID）を選ぶ
  V->>L: mode = 選んだモード（v-model）
  L-->>V: scanButton・showPower が変わる（RFID なら「読み取り」⇔「停止」、出力設定の「その他」）
  L->>D: watch(mode) → select(mode)
  D->>GD: getDevice(mode)
  GD-->>D: device
  alt 今のデバイスと違う
    D->>Dev: release()（トリガー購読解除・旧デバイス close）
    D->>Dev: 新しい device.open()
  end
  D->>D: トリガーキーの購読をやり直す（RFID なら購読しない）
  D-->>V: deviceLabel を更新
```

**例外・分岐**
- 一覧はそのまま残る。RFID は常に `multiple`（読むたびに追加）。
- デバイスが使えないモードに切り替えると `deviceError` が出て「読み取り」が無効になる。
