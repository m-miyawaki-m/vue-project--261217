# 土台の実装と後続スレッドへの引き継ぎ（2026-12-17）

土台（Vite / Vuetify / ルーター / Pinia / 共通レイアウト / Base 部品 / 共通ロジック）と、
**顧客業務・読み取り・紐づけの業務ロジック層**まで実装済み。後続の 3 スレッドは**画面（.vue / .ts）だけ**を足せばよい。

## 後続スレッドの担当ファイル（ここだけを変更すれば衝突しない）

| スレッド | 変更するファイル | 使うもの（実装済み） |
| --- | --- | --- |
| App + メニュー | `src/pages/start/*`、`src/pages/home/*` | `BaseButton`、`PageLayout`、`menuItems.ts`（顧客は登録済み） |
| 顧客 検索・一覧・詳細 | `src/features/customer/search/*`、`list/*`、`detail/*`（新しい部分部品も各フォルダ内に） | `features/customer/{types,api,store}.ts`、`list/listFields.ts`、`CardList`、`useScanResult`/`openScan`、`useLeaveGuard`、`useConfirm`、`useNotify`、`rules` |
| 読み取り・紐づけ | `src/pages/scan/*`、`src/pages/link/*` | `shared/scan/{types,useScan,scanStore}.ts`、`shared/scan/engines`（`getEngine(mode)`）、`shared/scan/devices`（`getDevice`、`DEVICE_LABELS`）、`shared/link`（`getLinkHandler(kind)`） |

ルート定義（`routes.ts`）・ルーター・業務の登録（`features/index.ts`）は登録済みなので触らなくてよい。
共通部品・共通ロジックに足りないものがあれば、その画面のフォルダ内に置くか、PR に「共通部品の追加」と明記する。

## 実装済みの API（抜粋）

- 顧客業務 `features/customer/api.ts`:
  `getCustomerOptions()`（地域・担当者・状態の選択肢）、`searchCustomers(input)`、`getCustomerDetail(id)`、
  `saveCustomerDetail(id, input)`、`verifyCustomerId(id)`、`linkCustomerTags(id, items)`。すべて `ApiResult<T>` を返す
- 顧客ストア `useCustomerStore`: `searchInput` `openGroups` `listItems` `searched` `detail` `options`、
  `setListItems` `setDetail` `setOptions` `clearSearchInput` `reset`
- 通知: `useNotify().success/error/info/alert`、確認: `await useConfirm()(message, { kind: 'danger', okText: '破棄' })`
  （表示は App.vue の `AppNotifier` が行うので、画面にダイアログ・スナックバーを置かない）
- 通信中表示: `callApi` を通すと `PageLayout` のプログレスバーが自動で出る
- 入力チェック: `rules.required()` `maxLength(n)` `minLength(n)` `digits()` `numeric()` `alphanumeric()` `katakana()` `phone()` `email()` `date()` `range(min,max)`、`isFilled(v)`
- 読み取り: `openScan(request)`、`useScanResult(target, cb)`、`parseScanQuery(route.query)`、
  `getEngine(mode).scan()` / `.start(onItem)` / `.stop()`、`useScanStore().setResult / setLink / linkItems / linkRequest`
- 紐づけ: `getLinkHandler('customer')` → `{ idLabel: '顧客ID', verify, save }`

## 決めたこと（方針書にない細部）

- PC 幅でも 430px に収めるため、`App.vue` の `v-app` を高さ 100dvh＋`transform` にし、`v-main` を `scrollable` にした（独自スタイルは App.vue のみ）
- 通知の使い分け: 通信の 0（通信不可）・401・403・5xx はダイアログ、それ以外（400・404・409 など）はスナックバー（`ApiError.isSevere`）
- 方針書 11.3 の `@/composables/useConfirm`・`useNotify` は、Pinia の `shared/notify/notifyStore.ts` を包む形で実装
- 読み取りデバイスは現段階すべて `mockDevice`（`VITE_SCAN_DEVICE=real` のときだけ設定どおりに選ぶ）。`externalReader.ts`（`registerPlugin`）と Android 側の雛形は Capacitor 8 導入時に作成済み（方針書 12.8）
- 紐づけ画面の「呼び出し元まで戻る」は、読み取り画面を開いた画面へ戻す（`router.go(-2)` 相当）。紐づけスレッドで実装
