# 顧客検索: 顧客コードの読み取りアイコン

**概要**: 顧客コード欄の読み取りアイコンで、共通の読み取り画面をパラメータ付きで開く。前回の結果を消してから移る。

**前提**: 検索画面を表示中。

**関係する関数**
- `useCustomerSearchPage().onScanCode`（`src/features/customer/composables/useCustomerSearchPage.ts`）
- `openScan()` / `toScanQuery()`（`src/shared/scan/useScan.ts`）
- `useScanStore().setResult`（`src/shared/scan/scanStore.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant SC as useScan.ts
  participant SS as ストア<br>useScanStore
  participant R as ルーター

  U->>V: 顧客コード欄のアイコン（click:append-inner）
  V->>L: onScanCode()
  L->>SC: openScan({ modes: ['barcode','qr','ocr'], target: 'customer-search.code', title: '顧客コードの読み取り' })
  SC->>SS: setResult(null)（前回の結果を消す）
  SC->>SC: toScanQuery(request)
  SC->>R: router.push({ name: 'scan', query })
  Note over R: 読み取りは meta.common なので顧客ストアは reset されない
  R-->>U: 読み取り画面（scan/open.md）
```

**例外・分岐**
- 検索条件はストアにあるので、読み取りから戻っても消えない。
