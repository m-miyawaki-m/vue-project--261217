# 顧客検索: 「検索」

**概要**: 入力チェック → 検索 → 結果をストアへ → 一覧へ。入力チェック NG なら、NG 項目を含む閉じたグループを開いて止まる。

**前提**: 検索画面を表示中。フッターの「検索」を押す、または入力欄で Enter（`v-form` の submit）。

**関係する関数**
- `useCustomerSearchPage().onSearch` / `openErrorGroups` / `dateOrder`（`src/features/customer/composables/useCustomerSearchPage.ts`）
- `searchCustomers()`（`src/features/customer/api.ts`。`toApiDate`・`toListItemView` で変換）
- `getCustomers()`（`src/api/client/customer.ts`）
- `useCustomerStore().setListItems`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant S as ストア<br>useCustomerStore
  participant A as 業務API<br>customer/api.ts
  participant C as callApi
  participant M as 通信メソッド<br>getCustomers
  participant R as ルーター

  U->>V: フッター「検索」（または Enter）
  V->>L: onSearch()
  opt loading 中・form 未生成
    L-->>V: return（二度押し防止）
  end
  L->>V: form.validate()（rules・dateOrder）
  alt 入力チェック NG
    V-->>L: { valid: false, errors }
    L->>L: openErrorGroups(errors の id)
    L->>S: openGroups に NG のグループを追加
    V-->>U: NG の項目にエラー表示（先へ進まない）
  else OK
    L->>L: loading = true（フッターの検索がローディング・進捗バー）
    L->>A: searchCustomers(condition)
    A->>C: callApi(() => getCustomers(params))
    Note over A: 空文字は undefined、日付は '/' → '-'（toApiDate）
    C->>M: getCustomers(params)
    M-->>C: { data: { items } }
    C-->>A: { ok: true, data }
    A->>A: items.map(toListItemView)
    A-->>L: { ok: true, data: CustomerListItemView[] }
    L->>L: loading = false
    L->>S: setListItems(data)（searched = true）
    L->>R: router.push({ name: 'customer-list' })
    R-->>U: 顧客一覧（customer-list/show.md）
  end
```

**例外・分岐**
- 通信エラー: `callApi` が通知し `{ ok: false }`。`loading = false` にして画面に留まる（[共通: 通信](../common/call-api.md)）。
- 0 件でも一覧へ進み、一覧で「該当するデータがありません」を出す。
