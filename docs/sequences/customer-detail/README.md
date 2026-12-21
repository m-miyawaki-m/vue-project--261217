# 顧客詳細のイベント

画面: `src/features/customer/pages/detail/index.vue` ／ ロジック: `composables/useCustomerDetailPage.ts` の `useCustomerDetailPage()` ／ ルート: `customer-detail`（`/customer/:id`）

PoC。ページの値は `CustomerDetailModel`（`customer`・`input`）1 つ。編集欄は子の `CustomerEditForm` に `model.input` を v-model で渡す。通知はページに置いた BaseSnackbar に出す。

フッター（表示モード）: ホーム／一覧／編集（主操作）／電話／その他（シート）
フッター（編集モード）: キャンセル／保存（主操作）

| イベント | ファイル |
| --- | --- |
| 初期表示 | [mounted.md](mounted.md) |
| 「編集」 | [edit.md](edit.md) |
| 「キャンセル」（編集モード） | [cancel.md](cancel.md) |
| 「保存」（編集モード） | [save.md](save.md) |
| 「電話」 | [call.md](call.md) |
| 「一覧」（フッター） | [footer-list.md](footer-list.md) |
| 「その他」→ 来店履歴／地図 | [other-sheet.md](other-sheet.md) |
| ヘッダーの「戻る」 | [../common/header-back.md](../common/header-back.md) |
