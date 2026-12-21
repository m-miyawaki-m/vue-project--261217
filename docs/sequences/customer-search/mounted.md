# 顧客検索: 初期表示

**概要**: 検索条件はストアの `searchInput` をそのまま表示する（前回の条件が残る）。マウント時にプルダウン（地域・担当者）の選択肢を取得する。取得済み・キャッシュ済みなら通信しない。

**前提**: Home の「顧客」、一覧のフッター「検索」、読み取りからの戻りなどで表示された。

**関係する関数**
- `useCustomerSearchPage()` の `loadOptions`（`onMounted`）（`src/features/customer/composables/useCustomerSearchPage.ts`）
- `getCustomerOptions()` → `loadMasters()`（`src/features/customer/api.ts`。マスタは `mastersCache` にキャッシュ）
- `getCustomerMasters()`（`src/api/client/customer.ts`）
- `useCustomerStore().setOptions`（`src/features/customer/store.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant S as ストア<br>useCustomerStore
  participant A as 業務API<br>customer/api.ts
  participant C as callApi
  participant M as 通信メソッド<br>getCustomerMasters

  V->>L: useCustomerSearchPage()
  L->>S: storeToRefs → searchInput（v-model）・openGroups・options
  L->>L: useScanResult('customer-search.code', …) を登録（scan-result.md）
  V-->>U: 前回の条件のまま表示
  V->>L: onMounted → loadOptions()
  alt options 取得済み（ストアにある）
    L-->>L: 何もしない
  else 未取得
    L->>A: getCustomerOptions()
    A->>A: loadMasters()
    alt mastersCache あり
      A-->>A: キャッシュを使う
    else キャッシュなし
      A->>C: callApi(() => getCustomerMasters())
      C->>M: getCustomerMasters()
      M-->>C: { data: { areas, staffs, statuses } }
      C-->>A: { ok: true, data }
      A->>A: mastersCache に保存
    end
    A->>A: toOptionsView()（{ title, value } の配列に変換）
    A-->>L: { ok: true, data: CustomerOptionsView }
    L->>S: setOptions(data)
    S-->>V: 地域・担当者のプルダウンに選択肢が入る
  end
```

**例外・分岐**
- 取得に失敗したら `callApi` が通知し（[共通: 通信](../common/call-api.md)）、選択肢は空のまま。検索自体はできる。
- `mastersCache` は業務の reset では消えない（アプリを開き直すまで保持）。ストアの `options` は reset で消えるが、次の取得はキャッシュから返る。
