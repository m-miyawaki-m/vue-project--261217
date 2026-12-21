# 顧客検索: 顧客コードの読み取りアイコン

**概要**: 子の部品が「押された」ことだけを emit し、ページが読み取り画面へ進む。PoC なので読み取った値を欄に戻す処理はまだない（データ層を分けるときに足す）。

**関係する関数**
- `CustomerConditionForm` の emit `scan`
- `useCustomerSearchPage().onScanCode`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant F as 子の部品<br>CustomerConditionForm
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant R as ルーター

  U->>F: 顧客コード欄の読み取りアイコン
  F->>L: emit('scan') → onScanCode()
  L->>R: router.push({ name: 'scan', query: { modes: 'barcode,qr,ocr', title } })
  R-->>U: 読み取り画面（scan/README.md）
```
