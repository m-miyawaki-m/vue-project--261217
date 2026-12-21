# 顧客一覧のイベント

画面: `src/features/customer/pages/list/index.vue` ／ ロジック: `composables/useCustomerListPage.ts` の `useCustomerListPage()` ／ ルート: `customer-list`

PoC。ページの値は `CustomerListModel`（`condition`・`rows`・`fields`）1 つで、URL のクエリから作り直す。

フッター: ホーム（nav）／検索（nav。今の条件のクエリを付けて戻る）

| イベント | ファイル |
| --- | --- |
| 表示（クエリの条件で見本データを絞り込む） | [show.md](show.md) |
| カードを押す | [select-card.md](select-card.md) |
| 「検索」（フッター） | [footer-search.md](footer-search.md) |
| 「ホーム」（フッター） | [../common/footer-home.md](../common/footer-home.md) |
| ヘッダーの「戻る」 | [../common/header-back.md](../common/header-back.md) |
