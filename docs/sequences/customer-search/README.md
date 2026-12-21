# 顧客検索のイベント

画面: `src/features/customer/pages/search/index.vue` ／ ロジック: `composables/useCustomerSearchPage.ts` の `useCustomerSearchPage()` ／ ルート: `customer-search`

PoC（見本データ・通信なし）。ページの値は `CustomerSearchModel`（`condition`・`openGroups`）1 つで、入力欄は子の `CustomerConditionForm` に v-model で渡す。

フッター: ホーム（nav）／クリア（action）／検索（action・主操作）

| イベント | ファイル |
| --- | --- |
| 初期表示（URL のクエリから条件を戻す） | [mounted.md](mounted.md) |
| 「検索」（フッター） | [search.md](search.md) |
| 「クリア」（フッター） | [clear.md](clear.md) |
| 顧客コードの読み取りアイコン | [scan-code.md](scan-code.md) |
| 「ホーム」（フッター） | [../common/footer-home.md](../common/footer-home.md) |
| ヘッダーの「戻る」 | [../common/header-back.md](../common/header-back.md) |
