# 画面イベントのシーケンス図

## 概要（先に結論）

- 画面ごとに、利用者の操作と画面のライフサイクル（初期表示・離脱など）を **1 イベント 1 ファイル** の Mermaid シーケンス図にしたもの。
- 図は **今のコード** に合わせて書いている（関数名はすべて実在するもの）。コードを変えたら図も直す（コメントと同じ扱い。方針書 16 章）。
- どの画面にも出てくる流れ（戻る・フッター・通信・確認ダイアログ・業務の切り替え）は [common/](common/README.md) にまとめ、各図からはリンクで参照する。

## 画面一覧

| 画面 | ルート name | イベント一覧 |
| --- | --- | --- |
| 共通の流れ | - | [common/](common/README.md) |
| App（最初の画面） | `start` | [start/](start/README.md) |
| Home（メニュー） | `home` | [home/](home/README.md) |
| 顧客検索 | `customer-search` | [customer-search/](customer-search/README.md) |
| 顧客一覧 | `customer-list` | [customer-list/](customer-list/README.md) |
| 顧客詳細（表示／編集モード） | `customer-detail` | [customer-detail/](customer-detail/README.md) |
| 読み取り（全業務共通） | `scan` | [scan/](scan/README.md) |
| 紐づけ（全業務共通） | `link` | [link/](link/README.md) |

## 図の読み方

登場人物は次の名前で統一している（左から右へ、利用者に近い順）。

| 登場人物 | 実体 |
| --- | --- |
| ユーザー | 利用者 |
| 画面 | `features/<業務>/pages/.../index.vue`（テンプレート。`MainLayout`・`MainFooter`・`Base〜` 部品・業務の部品を含む） |
| 画面ロジック | `features/<業務>/composables/useXxxPage.ts` の `useXxxPage()` |
| フッター | ページの `#footer` に並べた部品（`src/layouts/MainLayout/` の FooterHome・FooterNav・FooterAction・FooterSheet＋SheetItem） |
| ストア | Pinia ストア（`useScanStore` など。データ置き場のみ。顧客は PoC でストアなし） |
| 業務API | `src/features/<業務>/api.ts`（通信用メソッドを callApi で包んで呼ぶ。型変換はしない） |
| callApi | `src/shared/api/callApi.ts`（通信中表示・エラー通知の共通処理） |
| 通信メソッド | `src/api/client/`（今は仮実装。300ms 待って固定データを返す） |
| エンジン／デバイス | `src/shared/scan/engines/`・`src/shared/scan/devices/`（今は `mockDevice` のみ動作） |
| ルーター | vue-router（`router.push` / `back` / `go`、ナビゲーションガード） |
| 通知 | `src/shared/notify/notifyStore.ts` ＋ `AppNotifier.vue`（スナックバー・ダイアログ） |

- 実線の矢印 `->>` は呼び出し、点線の矢印 `-->>` は戻り値・通知。
- `alt` は分岐、`opt` は条件を満たすときだけ、`loop` は繰り返し。
- 各ファイルは「概要 → 前提 → 関係する関数 → 図 → 例外・分岐」の順。

## メンテナンス

- 画面を足したら、その画面のフォルダと `README.md`（イベント一覧）を作り、この表に 1 行足す（[新しい画面を作るときの手引き](../guides/new-screen.md) 7 章）。
- 1 ファイルに 1 イベント。ファイル名は英小文字のケバブケース（例 `save.md`）、見出しは「画面名: イベント名」。
