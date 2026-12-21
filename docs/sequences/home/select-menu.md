# Home: メニューのボタンを押す

**概要**: グループ（アコーディオン）の中のボタンを押すと、そのボタンの `to` の画面へ遷移する。ボタンにロジックはない。

**前提**: Home を表示中。ボタンはテンプレートにべた書き（今は「顧客検索」と「バーコード・QR 読み取り」）。

**関係する部品**
- `BaseButton` の `to`（`src/components/ui/BaseButton.vue`。遷移は v-btn の `to` が行う）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>home/pages（BaseButton）
  participant R as ルーター

  U->>V: 「顧客検索」を押す
  V->>R: router.push({ name: 'customer-search' })
  R-->>U: 顧客検索を表示（初期表示は customer-search/mounted.md）
```

**例外・分岐**
- 「読み取り」グループの「バーコード・QR 読み取り」は `{ name: 'scan', query: { modes: 'barcode,qr' } }` へ遷移する（呼び出し元なしなので「確定」は前の画面へ戻るだけ）。
- 業務を追加したら、テンプレートに BaseButton を 1 つ足すだけで遷移するようになる。
