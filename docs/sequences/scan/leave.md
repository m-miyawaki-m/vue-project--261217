# 読み取り: 画面を離れる

**概要**: どの方法で離れても、RFID の読み取り中なら必ず止め、紐づけ画面へ進むとき以外は紐づけの引き継ぎを消す。画面が破棄されるときにデバイスを閉じる。

**前提**: 読み取り画面を表示中（確定・キャンセル・紐づけへ・ヘッダーの戻る・端末の戻る）。

**関係する関数**
- `useScanPage()` の `onBeforeRouteLeave`（`src/features/scan/composables/useScanPage.ts`）
- `useScanDevice()` の `onBeforeUnmount` → `release`（`src/features/scan/composables/useScanDevice.ts`）

```mermaid
sequenceDiagram
  participant R as ルーター
  participant L as 画面ロジック<br>useScanPage()
  participant E as rfidEngine
  participant SS as ストア<br>useScanStore
  participant D as useScanDevice
  participant Dev as デバイス

  R->>L: onBeforeRouteLeave(to)
  opt rfidRunning
    L->>E: getEngine('rfid').stop()
    E->>Dev: device.stop()
    L->>L: rfidRunning = false
  end
  alt to.name = 'link'
    L-->>SS: 引き継ぎを残す
  else それ以外（呼び出し元へ戻るなど）
    L->>SS: setLink(null, [])
  end
  L-->>R: true（必ず離れられる）
  R->>D: 画面の破棄 → onBeforeUnmount
  D->>Dev: release()（トリガー購読解除・device.close()）
```

**例外・分岐**
- 確定の結果（`store.result`）はここでは消さない（呼び出し元が受け取ってから消す）。
