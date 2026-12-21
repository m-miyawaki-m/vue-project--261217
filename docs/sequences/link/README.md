# 紐づけ画面のイベント（全業務共通）

画面: `src/features/link/pages/index.vue` ／ ロジック: `composables/useLinkPage.ts` の `useLinkPage()` ／ ルート: `link`（`meta.common`）

読み取り画面の「紐づけへ」から来る。業務ごとの処理（ID の名前・確認・登録）は `LinkHandler` として登録したもの（顧客は `src/features/customer/link.ts`）を使う（方針書 12.7）。

フッター: キャンセル／読み取りに戻る／登録（主操作）。紐づけの情報がないときは「閉じる」だけ。

| イベント | ファイル |
| --- | --- |
| 初期表示（引き継ぎの読み込み・ID の自動確認） | [open.md](open.md) |
| 「確認」（ID の確認。Enter でも） | [verify.md](verify.md) |
| ID 欄を書き換える | [id-input.md](id-input.md) |
| ID 欄の読み取りアイコン | [read-id.md](read-id.md) |
| 紐づける値の削除 | [remove.md](remove.md) |
| 「登録」 | [save.md](save.md) |
| 「読み取りに戻る」 | [back-to-scan.md](back-to-scan.md) |
| 「キャンセル」 | [cancel.md](cancel.md) |
| 「閉じる」（紐づけの情報がないとき） | [close.md](close.md) |
| 画面を離れる（引き継ぎの保存・消去） | [leave.md](leave.md) |
| ヘッダーの「戻る」 | [../common/header-back.md](../common/header-back.md)（離脱時の処理は leave.md） |
