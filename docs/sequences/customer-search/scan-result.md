# 顧客検索: 読み取り画面から戻る（結果の受け取り）

**概要**: 読み取り画面の「確定」で結果がストアに置かれ、検索画面に戻る。検索画面は作り直され、`useScanResult` が自分宛ての結果を受け取って顧客コード欄に入れる。

**前提**: [scan-code.md](scan-code.md) で読み取り画面を開き、[読み取りの「確定」](../scan/confirm.md) を押した。

**関係する関数**
- `useScanResult()`（`src/shared/scan/useScan.ts`。`watch(store.result, …, { immediate: true })`）
- `useCustomerSearchPage()` の受け取り処理（`condition.value.code = result.items[0]?.value ?? ''`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant R as ルーター
  participant V as 画面<br>CustomerSearchPage.vue
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant SC as useScanResult
  participant SS as ストア<br>useScanStore
  participant S as ストア<br>useCustomerStore

  Note over SS: 読み取り画面で setResult({ target: 'customer-search.code', items })
  R->>V: router.back() で検索画面を作り直す
  V->>L: useCustomerSearchPage()
  L->>SC: useScanResult('customer-search.code', onResult)
  SC->>SS: store.result を watch（immediate）
  alt result あり、かつ target が一致
    SC->>SS: setResult(null)（受け取ったので消す）
    SC->>L: onResult(result)
    L->>S: searchInput.code = items[0].value
    S-->>V: 顧客コード欄に値が入る
  else result なし（キャンセルで戻った）・別の target
    SC-->>L: 何もしない
  end
  V->>L: onMounted → loadOptions()（mounted.md。取得済みなら通信なし）
  V-->>U: ほかの条件は残ったまま表示
```

**例外・分岐**
- 読み取り画面で「キャンセル」した場合は結果がないので、顧客コードは変わらない。
