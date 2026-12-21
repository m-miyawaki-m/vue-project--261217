# 顧客詳細のイベント（表示モード／編集モード）

画面: `src/features/customer/pages/detail/index.vue` ／ ロジック: `composables/useCustomerDetailPage.ts` の `useCustomerDetailPage(props)` ／ ルート: `customer-detail`（`/customer/:id`、`props: true`）

- 表示モードのフッター: ホーム（nav）／一覧（nav）／編集（action・主操作）／電話（action）／その他（sheet）
- 編集モードのフッター: キャンセル／元に戻す（変更ありのみ）／保存（変更ありのみ・主操作）

| イベント | モード | ファイル |
| --- | --- | --- |
| 初期表示（詳細を取得） | - | [mounted.md](mounted.md) |
| 別の顧客に切り替わる（同じ画面のまま :id が変わる） | - | [id-change.md](id-change.md) |
| 「編集」 | 表示 | [edit.md](edit.md) |
| 「電話」 | 表示 | [call.md](call.md) |
| 「その他」→ 来店履歴／地図 | 表示 | [other-sheet.md](other-sheet.md) |
| 「一覧」 | 表示 | [footer-list.md](footer-list.md) |
| 「ホーム」 | 表示 | [../common/footer-home.md](../common/footer-home.md) |
| 「保存」 | 編集 | [save.md](save.md) |
| 「元に戻す」 | 編集 | [revert.md](revert.md) |
| 「キャンセル」 | 編集 | [cancel.md](cancel.md) |
| 画面を離れる（戻る・端末の戻る。変更ありなら確認） | 両方 | [leave.md](leave.md) |
