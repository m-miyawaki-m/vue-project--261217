# 顧客詳細: 別の顧客に切り替わる

**概要**: 同じ詳細画面のまま `:id` だけ変わったとき（ルートの再利用）は、`watch(props.id)` で読み直す。

**前提**: 詳細画面を表示中に、別の顧客の詳細へ遷移した（今のアプリにこの導線はないが、将来の関連顧客リンクなどに備えている）。

**関係する関数**
- `useCustomerDetailPage()` の `watch(() => props.id, load)`（`src/features/customer/composables/useCustomerDetailPage.ts`）

```mermaid
sequenceDiagram
  participant R as ルーター
  participant V as 画面<br>customer/pages/detail
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant S as ストア<br>useCustomerStore

  R->>V: 同じコンポーネントのまま props.id が変わる
  V->>L: watch(props.id) → load(newId)
  L-->>V: view は store.detail.id ≠ newId なので null（前の顧客を出さない）
  L->>L: backToView()（編集中でも表示モードへ）
  Note over L: 以降は mounted.md と同じ（getCustomerDetail → setDetail）
  L->>S: setDetail(新しい顧客)
  S-->>V: 新しい顧客を表示
```

**例外・分岐**
- 編集中に切り替わっても、離脱ガード（`onBeforeRouteLeave`）は同じコンポーネント内の更新では呼ばれないため、確認なしで編集中の値は捨てられる。
