# 紐づけ: ID 欄の読み取りアイコン

**概要**: 画面を移らずに、その場でバーコードエンジンで 1 回読み、ID 欄に入れてすぐ確認する。

**前提**: handler がある。

**関係する関数**
- `useLinkPage().onReadId`（`src/features/link/composables/useLinkPage.ts`）
- `getEngine('barcode').scan()`（`src/shared/scan/engines/barcodeEngine.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>link/pages
  participant L as 画面ロジック<br>useLinkPage()
  participant E as barcodeEngine
  participant Dev as デバイス
  participant N as 通知<br>notifyStore

  U->>V: ID 欄の読み取りアイコン（click:append-inner）
  V->>L: onReadId()
  L->>L: readingId = true（ID 欄がローディング、確認ボタンは無効）
  L->>E: getEngine('barcode').scan()
  E->>Dev: getDevice('barcode') → device.scan('barcode')
  alt 読めた
    Dev-->>E: item
    E-->>L: item（値を trim）
    L->>L: idValue = item.value（watch で確認結果を消す）
    L->>L: await onVerify()（verify.md）
  else 読めない
    E-->>L: null
    L->>N: info('読み取れませんでした')
  else 失敗（例外）
    E-->>L: throw
    L->>N: error(メッセージ または '読み取りに失敗しました')
  end
  L->>L: readingId = false
```

**例外・分岐**
- 読み取り画面と違い、デバイスの open／close やトリガーキーの購読はしない。
