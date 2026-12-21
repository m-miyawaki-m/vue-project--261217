# 読み取り: 機器のトリガーキー（外部機器）

**概要**: 外部機器のトリガーキーで読んだ値も、「読み取り」と同じく一覧に足す。購読は読み取り画面を表示している間だけ。

**前提**: 外部機器（`external`）を使うモード（RFID 以外）。仮実装の `mockDevice` には `onTrigger` がないため、今は動かない。

**関係する関数**
- `useScanDevice().select`（`device.onTrigger(onTrigger)` を購読）／`release`（`src/features/scan/composables/useScanDevice.ts`）
- `useScanPage().addItem`（`useScanDevice(mode, addItem)` で渡している）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant Dev as 外部機器<br>externalDevice
  participant D as useScanDevice
  participant L as 画面ロジック<br>useScanPage()

  Note over D,Dev: 初期表示・モード切替で onTrigger(addItem) を購読済み
  U->>Dev: 機器のトリガーキーを押す
  Dev->>D: onTrigger のコールバック(item)
  D->>L: addItem(item)
  L->>L: addScanItem(items, item, multiple)
  L-->>U: 一覧に追加
  Note over D,Dev: 画面を離れる（onBeforeUnmount）と release() で購読解除・close
```

**例外・分岐**
- RFID モードではトリガーキーを購読しない（「読み取り」の開始／停止で読む）。
