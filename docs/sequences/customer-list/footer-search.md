# 顧客一覧: 「検索」（フッター）

**概要**: 検索画面へ進む（nav）。同じ顧客業務の中なのでストアは reset されず、前回の条件が残った検索画面が出る。

**前提**: 一覧を表示中。

**関係する関数**
- `useCustomerListPage()` の `footerItems`（`{ kind: 'nav', to: { name: 'customer-search' } }`）
- `usePageFooter().onItemClick`（[共通: フッター](../common/footer-item.md)）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター<br>usePageFooter()
  participant R as ルーター
  participant FR as featureReset<br>beforeEach
  participant V as 検索画面

  U->>PF: 「検索」を押す
  PF->>R: router.push({ name: 'customer-search' })
  R->>FR: beforeEach(to=customer-search, from=customer-list)
  FR-->>R: 同じ業務（customer）なので reset しない
  R->>V: 検索画面を表示（customer-search/mounted.md）
  V-->>U: 前回の条件のまま
```

**例外・分岐**
- `push` なので履歴が積まれる（ヘッダーの「戻る」では一覧へ戻る）。
