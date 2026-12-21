# 新しい画面を作るときの手引き

人と Claude のどちらが読んでも同じ手順で画面を足せるようにするための手引き。
設計の理由や細かい決まりは [設計方針書](../architecture.md) が正で、この手引きは「何をどの順に作るか」と「コピーして使える雛形」をまとめたもの。食い違ったら方針書に合わせ、この手引きを直す。

## 0. 概要（先に結論）

**まず、作る画面がどちらに当たるかを決める。**

| ケース | 例 | 作るもの | 登録する場所 |
| --- | --- | --- | --- |
| **A. 新しい業務を追加する** | メニューの「受注」を実装する | `features/<業務>/` 一式（types / api / store / routes / index / 画面）と `api/client/<業務>.ts` | `features/index.ts`・`router/routes.ts` に 1 行ずつと、メニュー（`features/home/pages/index.vue`）にボタン 1 つ |
| **B. 既存の業務に画面を足す** | 顧客に「来店履歴」画面を足す | `pages/<画面>/index.vue`＋`composables/useXxxPage.ts` と、必要な型・API・ストア項目 | その業務の `routes.ts` に 1 ルート |
| （C. 業務に属さない共通画面） | 設定画面など | `features/<画面>/`（`pages/index.vue`＋`composables/useXxxPage.ts`＋`routes.ts`） | `router/routes.ts` に 1 行（3.1） |

**必ず守ること（方針書の REQUIRED）**

1. 画面は `features/<業務>/pages/<画面>/index.vue`（テンプレートと呼び出しだけ）と `features/<業務>/composables/useXxxPage.ts`（ロジック）の 2 ファイルに分ける（2 章・5 章）
2. 画面は `MainLayout` でラップし、`#header`（MainHeader）・main・`#footer`（FooterHome / FooterNav / FooterAction / FooterSheet）に部品を並べる（4 章）
3. ボタン・入力欄などは `components/ui/` の `Base〜` を使い、`v-btn` 等を直接書かない（8 章）。業務の部品は `features/<業務>/components/` に作り、値は `v-model` で受け取る（6.5）
4. 通信は `features/<業務>/api.ts`（業務 API）の関数を呼ぶだけ。業務 API の結果は通信用の型のままレスポンス用ストアに置き（画面をまたぐ UI の状態は UI 用ストア）、画面に出す形への変換は画面ロジック（`useXxxPage()`）で行う（5.3・6 章・13 章）
5. 型・関数・props などすべてに日本語の TSDoc を書く（16 章）

**終わりの条件**: `npm run build` と `npm run docs:check` が通り、画面を実際に操作して確かめたこと（7 章のチェックリスト）。

Claude に頼むときは `/new-screen <作りたい画面の説明>` を使う（9 章）。

### 0.1 今は PoC：まずは顧客業務と同じ形で作る（方針書 2.1・2.2・6.6）

いまはワイヤーフレームの代わりの PoC 段階。新しい業務は **`src/features/customer/` をコピーして**、次の形で作る（2 章以降のストア・業務 API・通信を使う手順は、データ層を分けた後に使う）。

| ファイル | 中身 |
| --- | --- |
| `types.ts` | 共通の型（1 件の型・検索条件）と、ページごとのモデル `<業務><画面>Model` |
| `sampleData.ts` | 見本データと選択肢（べた書き） |
| `condition.ts` | 検索条件の初期値・URL のクエリとの変換・絞り込み |
| `composables/useXxxPage.ts` | モデルを 1 つ `ref`（一覧は `computed`）で持ち、フッターから呼ぶ関数だけ書く |
| `components/` | 子の部品。モデルの一部を `defineModel` で受け、項目ごとに `Base〜` へ v-model |
| `pages/<画面>/index.vue` | `MainLayout` の `#header`・main・`#footer` に部品を置くだけ |
| `routes.ts` | ルートの配列（`meta.title`・`meta.parent`） |

- ページ間は小さな型だけ: 検索 → 一覧は条件をクエリで、一覧 → 詳細は ID を URL で渡す。
- 持ち出せるように、`pages`・`components`・`composables`・`types.ts`・`condition.ts`・`sampleData.ts`・`routes.ts` では **vue・vue-router・vuetify・`@/layouts/`・`@/components/ui/` だけ**を import する（`@/shared/` の useNotify などは使わない。通知はページに `BaseSnackbar` を置いて v-model で出す）。`npm run check:portable` で確かめる。対象の業務は `scripts/check-portable.mjs` の一覧に足す。
- 入力チェック・離脱確認・通信は PoC では作らない。

---

## 1. 全体の流れと層

画面から通信までの呼び出しは、次の順に一方向で流れる。新しい画面でもこの層を崩さない。

```
画面 pages/<画面>/index.vue … テンプレートだけ（MainLayout・Base〜部品・業務の部品・CardList）
  └ 画面ロジック composables/useXxxPage.ts … 入力チェック、遷移、ストアへの出し入れ、フッターの部品から呼ぶ関数
      │                                         Input → リクエスト、ストアのレスポンス → View の変換もここ
      ├ 変換 features/<業務>/converters.ts … 同じ業務の複数の画面で使う変換（純粋な関数）
      ├ レスポンス用ストア features/<業務>/responseStore.ts … 業務 API の結果を通信用の型のまま置くだけ
      ├ UI 用ストア features/<業務>/uiStore.ts … 画面をまたいで残す UI の状態（検索条件など）を置くだけ
      └ 業務 API features/<業務>/api.ts   … 通信用メソッドを callApi で包んで呼ぶ（複数の呼び出しのまとめ）。変換しない
          └ 通信用メソッド api/client/<業務>.ts … orval の生成クライアント（今はモック）
```

| 置くもの | 場所 | 名前の例 |
| --- | --- | --- |
| 画面の入力の型 | `features/<業務>/types.ts` | `OrderSearchInput`（初期値は `createOrderSearchInput()`） |
| 画面の表示の型 | `features/<業務>/types.ts` | `OrderListItemView` `OrderDetailView` |
| 通信用の型 | `api/client/model.ts` | `OrderDto` `GetOrdersParams` `OrderListResponse` |
| 画面に共通の変換 | `features/<業務>/converters.ts` | `toListItemView(dto)` `toDetailView(dto)` |
| ルート name / URL | `features/<業務>/routes.ts` | `order-search` / `/order/search` |
| 業務の部品 | `features/<業務>/components/` | `features/customer/components/CustomerDetailItem.vue` |

`features/A` から `features/B` を import しない。2 つ以上の業務で使うものは `components/ui/`・`shared/` に置き、PR に「共通部品の追加」と書く。

---

## 2. ケース A: 新しい業務を追加する

例として「受注（order）」業務の検索 → 一覧 → 詳細を作る。雛形は 4 章にあり、**そのままコピーして `order` / `Order` / `受注` を置き換えれば動く**（雛形は実際にこのリポジトリへ組み込み、`npm run build`・`npm run docs:check`・画面操作で確認済み）。

### 2.1 作るファイル

```
src/api/client/model.ts           … 通信用の型を追記（4.1）
src/api/client/order.ts           … 通信用メソッド（モック。4.2）
src/features/order/
├─ types.ts                       … Input / View（4.3）
├─ api.ts                         … 業務 API（4.4）
├─ converters.ts                  … レスポンス → View の変換（一覧・詳細で共通。4.4）
├─ responseStore.ts               … useOrderResponseStore（レスポンス用。4.5）
├─ uiStore.ts                     … useOrderUiStore（UI 用。4.5）
├─ routes.ts                      … 3 ルート（4.6）
├─ index.ts                       … 業務の登録（4.7）
├─ listFields.ts                 … 一覧カードの表示項目（4.9）
├─ pages/
│  ├─ search/index.vue           （4.8）
│  ├─ list/index.vue             （4.9）
│  └─ detail/index.vue           （4.10）
├─ composables/
│  ├─ useOrderSearchPage.ts      （4.8）
│  ├─ useOrderListPage.ts        （4.9）
│  └─ useOrderDetailPage.ts      （4.10）
└─ components/                   … この業務だけで使う部品（必要なときだけ）
```

作る順番は **型 → 通信用メソッド → 業務 API・変換 → ストア → ルート・登録 → 画面**。下の層から作ると、画面を書くときに型エラーで迷わない。

### 2.2 登録（3 か所に 1 行ずつ）

```ts
// src/features/index.ts … 業務の登録（ストアの reset など）
import { registerCustomerFeature } from './customer'
import { registerOrderFeature } from './order'          // ← 追加

export function registerFeatures(): void {
  registerCustomerFeature()
  registerOrderFeature()                                 // ← 追加
}
```

```ts
// src/router/routes.ts … ルート
import { customerRoutes } from '@/features/customer/routes'
import { orderRoutes } from '@/features/order/routes'   // ← 追加

export const routes: RouteRecordRaw[] = [
  // …
  ...customerRoutes,
  ...orderRoutes,                                        // ← 追加（未定義パスのリダイレクトより前）
  { path: '/:pathMatch(.*)*', redirect: { name: 'start' } },
]
```

```vue
<!-- src/features/home/pages/index.vue … メニュー（アコーディオンのグループに遷移だけのボタンを足す。べた書き） -->
<BaseAccordionPanel value="order" title="受注">
  <BaseButton block prepend-icon="mdi-cart-outline" class="mb-2" :to="{ name: 'order-search' }">受注検索</BaseButton>
</BaseAccordionPanel>
```

### 2.3 ルートの meta の決まり

| meta | 何に使うか | 値 |
| --- | --- | --- |
| `feature` | 別の業務へ移ったときに前の業務のストアを reset する（方針書 6.4） | 業務名（`'order'`）。業務内の全ルートで同じ値。`index.ts` の `registerFeatureReset('order', …)` と一致させる |
| `title` | ヘッダーのタイトル（MainHeader の `title` を省略したとき） | `'受注検索'` など |
| `parent` | 履歴がないとき（URL 直開き・再読み込み）の「戻る」先 | 1 つ上の画面のルート name。業務の最初の画面は `'home'` |
| `common` | 読み取り・紐づけのような全業務共通画面。業務を離れたと見なさない | 共通画面だけ `true` |

URL のパラメータ（`/order/:orderNo`）は `props: true` にして、画面の `defineProps` で受ける（`useRoute().params` を画面ロジックで読まない）。

---

## 3. ケース B: 既存の業務に画面を足す

例: 顧客業務に「来店履歴」画面（`/customer/:id/visits`）を足す場合（データ層を分けた後の手順。PoC の間は 0.1 のとおり見本データ・モデルで作る）。

1. **型**: `features/customer/types.ts` に表示の型（`CustomerVisitView` など）を足す。入力があれば `CustomerVisitInput` と `createCustomerVisitInput()` も
2. **通信**: `api/client/model.ts` に通信用の型、`api/client/customer.ts` に通信用メソッド（モック）を足す
3. **業務 API**: `features/customer/api.ts` に `getCustomerVisits(id)` などを足す。`callApi` で包んで、通信用の型のまま `ApiResult<T>` を返す（4.4 と同じ形）。View への変換は画面ロジックで行い、ほかの画面と共通なら `converters.ts` に足す
4. **ストア（必要なときだけ）**: 取得したレスポンスは `responseStore.ts`、画面をまたいで残したい UI の状態（検索条件など）は `uiStore.ts` に state と setter を足し、**`reset()` にも初期化を足す**。その画面の中だけで使う値は `useXxxPage()` の `ref` で持つ
5. **ルート**: `features/customer/routes.ts` に 1 件足す。`meta.feature` は `'customer'`、`parent` は戻り先の画面
6. **画面**: `features/customer/pages/visits/index.vue` と `features/customer/composables/useCustomerVisitsPage.ts` を作る（雛形は 4.8〜4.10 から近いものを選ぶ）
7. **入口**: 遷移元の画面に入口を作る。フッターなら `<FooterNav icon="mdi-history" label="来店履歴" :to="{ name: 'customer-visits', params: { id } }" />`（または FooterSheet の中の `SheetItem` に `:to`）、または `useXxxPage()` の関数で `router.push(...)`。いまの「準備中」通知（`onNotReady`）を置き換える

### 3.1 業務に属さない共通画面（ケース C）

`features/<画面>/` に `pages/index.vue`・`composables/useXxxPage.ts`・`routes.ts` を作り、`router/routes.ts` に足す（`features/home/` が最小の例）。どの業務からも開く画面なら `meta.common: true` にする（業務のストアが消えないように）。

---

## 4. 雛形（受注業務の例）

コピーしたら次の表のとおり置き換える。置き換えたあとに `npm run build` を通せば、名前の付け忘れは型エラーで見つかる。

| 雛形 | 置き換える先（例: 出荷業務） |
| --- | --- |
| `order` | 業務名（kebab-case 英小文字。例 `shipment`） |
| `Order` | 業務名（PascalCase。例 `Shipment`） |
| `受注` | 業務の日本語名（例 `出荷`） |
| `orderNo` | 一覧・詳細を識別する項目（例 `shipmentNo`） |
| 項目（`customerName` `status` …） | 業務の項目 |

### 4.1 通信用の型（`src/api/client/model.ts` の末尾に追記）

```ts
// ---- 受注（order） ----

/** 受注 1 件（サーバーが返す形） */
export interface OrderDto {
  /** 受注番号（例 `'O-0001'`）。一意 */
  orderNo: string
  /** 顧客名 */
  customerName: string
  /** 受注日 `'YYYY-MM-DD'` */
  orderedDate: string
  /** 状態コード。`'1'`=受付 / `'2'`=出荷済み / `'9'`=取消 */
  status: string
  /** 合計金額（円） */
  amount: number
  /** 備考。なければ省略 */
  note?: string
}

/** 受注検索（`getOrders`）のクエリパラメータ。省略した項目は条件に使わない */
export interface GetOrdersParams {
  /** 受注番号（部分一致） */
  orderNo?: string
  /** 顧客名（部分一致） */
  customerName?: string
  /** 状態コード（完全一致） */
  status?: string
  /** 受注日の開始 `'YYYY-MM-DD'`（この日を含む） */
  orderedFrom?: string
}

/** 受注検索の応答 */
export interface OrderListResponse {
  /** 条件に合う受注 */
  items: OrderDto[]
}
```

### 4.2 通信用メソッド（`src/api/client/order.ts`）

今はモック。実 API ができたら、このファイルを orval の生成物に置き換える（関数名・戻り値 `{ data }` の形を合わせておけば、業務 API は変えなくてよい）。

```ts
/**
 * 受注の通信用メソッド（仮実装。モックデータを返す）。
 *
 * 関数名・引数・戻り値の形は orval の生成物に合わせる。実 API ができたらこのファイルごと置き換える（方針書 13.3）。
 *
 * @remarks
 * 業務ロジックからは直接呼ばない。必ず業務 API（`features/order/api.ts`）が `callApi()` で包んで呼ぶ。
 *
 * @packageDocumentation
 */
import { ApiError } from '@/shared/api/ApiError'
import { mockResponse } from './mock'
import type { GetOrdersParams, OrderDto, OrderListResponse } from './model'

/** 受注のモックデータ */
const orders: OrderDto[] = [
  { orderNo: 'O-0001', customerName: '山田 太郎', orderedDate: '2026-12-01', status: '1', amount: 12000 },
  { orderNo: 'O-0002', customerName: '佐藤 花子', orderedDate: '2026-12-05', status: '2', amount: 5800, note: '午前着' },
  { orderNo: 'O-0003', customerName: '鈴木 一郎', orderedDate: '2026-12-10', status: '9', amount: 0, note: '顧客都合で取消' },
]

/**
 * 受注を検索する（`GET /orders`）。条件はすべて AND。文字列は部分一致、状態は完全一致、受注日は開始日以降。
 *
 * @param params - 検索条件。省略した項目は条件に使わない
 * @returns 応答（`data.items` に条件に合う受注。0 件なら空配列）
 */
export async function getOrders(params: GetOrdersParams) {
  const items = orders.filter(
    (o) =>
      (!params.orderNo || o.orderNo.includes(params.orderNo)) &&
      (!params.customerName || o.customerName.includes(params.customerName)) &&
      (!params.status || o.status === params.status) &&
      (!params.orderedFrom || o.orderedDate >= params.orderedFrom),
  )
  return mockResponse<OrderListResponse>({ items: structuredClone(items) })
}

/**
 * 受注を 1 件取得する（`GET /orders/{orderNo}`）。
 *
 * @param orderNo - 受注番号
 * @returns 応答（`data` に受注）
 * @throws {@link shared/api/ApiError!ApiError | ApiError} 見つからなければ 404
 */
export async function getOrder(orderNo: string) {
  const found = orders.find((o) => o.orderNo === orderNo)
  if (!found) throw new ApiError(404, `order not found: ${orderNo}`)
  return mockResponse<OrderDto>(structuredClone(found))
}
```

### 4.3 画面の型（`src/features/order/types.ts`）

```ts
/**
 * 受注業務の画面用の型（方針書 5.3）。
 * - 入力: `<業務><画面>Input`。項目はすべて必須、未入力は '' または null。初期値は `create<型名>()`
 * - 表示: `<業務><単位>View`。readonly、整形済み、未設定は '-'
 * 通信用の型（api/client/model.ts）はここでは使わない。通信用の型 → View の変換は画面ロジック（composables）か converters.ts が行う（方針書 5.3）。
 *
 * @packageDocumentation
 */
import type { SelectOption } from '@/components/ui/types'

/** 画面用入力インターフェース: 受注検索画面の入力項目 */
export interface OrderSearchInput {
  /** 受注番号（部分一致。読み取り画面から入力できる） */
  orderNo: string
  /** 顧客名（部分一致） */
  customerName: string
  /** 状態コード（プルダウン。未選択は null） */
  status: string | null
  /** 受注日の開始 'YYYY-MM-DD' または 'YYYY/MM/DD'、未入力は '' */
  orderedFrom: string
}

/**
 * 受注検索の入力項目の初期値を作る（クリア・reset でも使う）。
 *
 * @returns すべて未入力の入力項目（毎回新しいオブジェクト）
 */
export const createOrderSearchInput = (): OrderSearchInput => ({
  orderNo: '',
  customerName: '',
  status: null,
  orderedFrom: '',
})

/** 状態の選択肢（マスタを通信で取るならストアの options に置き、業務 API で作る） */
export const ORDER_STATUS_OPTIONS: SelectOption[] = [
  { title: '受付', value: '1' },
  { title: '出荷済み', value: '2' },
  { title: '取消', value: '9' },
]

/** 画面表示用データインターフェース: 受注一覧のカード 1 件 */
export interface OrderListItemView {
  /** 受注番号 */
  readonly orderNo: string
  /** 顧客名 */
  readonly customerName: string
  /** 受注日 'YYYY/MM/DD' */
  readonly orderedDate: string
  /** 状態の名称（例「受付」）。不明なコードは '-' */
  readonly statusLabel: string
  /** 合計金額（'12,000 円' の形） */
  readonly amountText: string
}

/** 画面表示用データインターフェース: 受注詳細 */
export interface OrderDetailView extends OrderListItemView {
  /** 備考。空は '-' */
  readonly noteText: string
}
```

### 4.4 業務 API（`src/features/order/api.ts`）と変換（`src/features/order/converters.ts`）

業務 API は通信用メソッドを `callApi` で包んで呼ぶだけで、型の変換はしない（方針書 13.1）。画面に出す形への変換は画面ロジックが行い、一覧と詳細の両方で使う変換は `converters.ts` に置く（方針書 5.3）。

`features/order/api.ts`

```ts
/**
 * 受注業務の業務 API（方針書 13.1・13.5）。
 * 通信用メソッドを callApi で包んで呼ぶ。型の変換はせず、通信用の型のまま返す（変換は画面ロジック）。
 * 画面の状態やストアは触らない（結果をストアに入れるのは画面ロジック composables/useXxxPage.ts）。
 *
 * どの関数も例外を投げず {@link ApiResult} を返す。エラーの通知は callApi が済ませているので、
 * 画面は `if (!result.ok) return` だけでよい。
 *
 * @packageDocumentation
 */
import { callApi, type ApiResult } from '@/shared/api/callApi'
import { getOrder, getOrders } from '@/api/client/order'
import type { GetOrdersParams, OrderDto, OrderListResponse } from '@/api/client/model'

/**
 * 受注を検索する（`GET /orders`）。
 *
 * @param params - 検索条件（通信用の型。画面の入力からの変換は画面ロジックが行う）
 * @returns 応答（`data.items` に条件に合う受注。0 件なら空配列）
 *
 * @example
 * ```ts
 * const result = await searchOrders(toOrdersParams(condition.value))
 * if (!result.ok) return
 * responses.setListItems(result.data.items)
 * ```
 */
export async function searchOrders(params: GetOrdersParams): Promise<ApiResult<OrderListResponse>> {
  return callApi(() => getOrders(params))
}

/**
 * 受注を 1 件取得する（`GET /orders/{orderNo}`）。
 *
 * @param orderNo - 受注番号
 * @returns 応答（`data` に受注）。見つからなければ `ok: false`（status 404。通知は callApi が行う）
 */
export async function getOrderDetail(orderNo: string): Promise<ApiResult<OrderDto>> {
  return callApi(() => getOrder(orderNo))
}
```

`features/order/converters.ts`

```ts
/**
 * 受注業務の変換（通信用の型 → 画面表示用の型。方針書 5.3）。
 *
 * 一覧と詳細の両方で使う変換だけをここに置く。1 つの画面だけで使う変換はその画面ロジック（composables）に書く。
 * 純粋な関数だけにし、通信・ストアは触らない。
 *
 * @packageDocumentation
 */
import type { OrderDto } from '@/api/client/model'
import { ORDER_STATUS_OPTIONS, type OrderDetailView, type OrderListItemView } from './types'

/** 未設定の値の表示 */
const NONE = '-'

/**
 * 受注 → 一覧カード 1 件の View。日付は 'YYYY/MM/DD'、状態は名称、金額は '12,000 円' の形にする。
 *
 * @param dto - 受注（ストアのレスポンス）
 * @returns 一覧カード 1 件の View（不明な状態コードは '-'）
 */
export function toListItemView(dto: OrderDto): OrderListItemView {
  return {
    orderNo: dto.orderNo,
    customerName: dto.customerName,
    orderedDate: dto.orderedDate.replaceAll('-', '/'),
    statusLabel: ORDER_STATUS_OPTIONS.find((o) => o.value === dto.status)?.title ?? NONE,
    amountText: `${dto.amount.toLocaleString('ja-JP')} 円`,
  }
}

/**
 * 受注 → 詳細の View（一覧カードの項目に備考を足したもの）。
 *
 * @param dto - 受注（ストアのレスポンス）
 * @returns 詳細の View（備考が空なら '-'）
 */
export function toDetailView(dto: OrderDto): OrderDetailView {
  return { ...toListItemView(dto), noteText: dto.note || NONE }
}
```

### 4.5 ストア（`src/features/order/responseStore.ts`・`src/features/order/uiStore.ts`）

ストアはレスポンス用と UI 用の 2 つに分ける（方針書 6.2）。どちらも値を置くだけで、通信・変換・入力チェックは書かない。

`features/order/responseStore.ts`

```ts
/**
 * 受注業務のレスポンス用ストア（方針書 6.2）。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { OrderDto } from '@/api/client/model'

/**
 * 受注業務のレスポンス用ストア（方針書 6.2）。業務 API の結果を通信用の型（OrderDto）のまま置くだけ。
 * 画面に出す形への変換は画面ロジック（composables）か converters.ts が行う。
 *
 * 別の業務へ移ると `reset()` が呼ばれて消える（方針書 6.4。登録は index.ts）。
 *
 * @returns ストア。メンバーは次のとおり。
 * - `listItems` … 検索結果（レスポンスの受注のまま）
 * - `detail` … 表示中の詳細（レスポンスの受注のまま）
 * - `setListItems(items)` … 検索結果を置く
 * - `setDetail(dto)` … 詳細を置く（null で消す）
 * - `reset()` … 全項目を初期値に戻す
 */
export const useOrderResponseStore = defineStore('order-response', () => {
  // state
  /** 検索結果（レスポンスの受注のまま） */
  const listItems = ref<OrderDto[]>([])
  /** 表示中の詳細（レスポンスの受注のまま） */
  const detail = ref<OrderDto | null>(null)

  // setter（値を入れるだけ）
  /**
   * 検索結果を置く。
   *
   * @param items - 検索結果の受注
   */
  function setListItems(items: OrderDto[]) {
    listItems.value = items
  }
  /**
   * 詳細を置く。
   *
   * @param dto - 受注（null で消す）
   */
  function setDetail(dto: OrderDto | null) {
    detail.value = dto
  }
  /** 別の業務へ移るときに呼ばれる（方針書 6.4）。全項目を初期値に戻す */
  function reset() {
    listItems.value = []
    detail.value = null
  }

  return { listItems, detail, setListItems, setDetail, reset }
})
```

`features/order/uiStore.ts`

```ts
/**
 * 受注業務の UI 用ストア（方針書 6.2）。
 *
 * @packageDocumentation
 */
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { createOrderSearchInput, type OrderSearchInput } from './types'

/**
 * 受注業務の UI 用ストア（方針書 6.2）。画面をまたいで残す UI の状態だけを置く（レスポンスは置かない）。
 * その画面の中だけで使う値（ダイアログの開閉など）はここに入れず、useXxxPage() の ref で持つ。
 *
 * 別の業務へ移ると `reset()` が呼ばれて消える（方針書 6.4。登録は index.ts）。
 *
 * @returns ストア。メンバーは次のとおり。
 * - `searchInput` … 検索条件（画面で storeToRefs して v-model に直接使う）
 * - `searched` … 検索済みか（未検索と 0 件を区別する）
 * - `setSearched(value)` … 検索済みかを置く
 * - `clearSearchInput()` … 検索条件だけを初期値に戻す（検索画面の「クリア」）
 * - `reset()` … 全項目を初期値に戻す
 */
export const useOrderUiStore = defineStore('order-ui', () => {
  // state
  /** 検索条件（画面で storeToRefs して v-model に直接使う） */
  const searchInput = ref<OrderSearchInput>(createOrderSearchInput())
  /** 検索済みか（未検索と 0 件を区別する） */
  const searched = ref(false)

  // setter（値を入れるだけ）
  /**
   * 検索済みかを置く。
   *
   * @param value - 検索したら true
   */
  function setSearched(value: boolean) {
    searched.value = value
  }
  /** 検索条件だけを初期値に戻す */
  function clearSearchInput() {
    searchInput.value = createOrderSearchInput()
  }
  /** 別の業務へ移るときに呼ばれる（方針書 6.4）。全項目を初期値に戻す */
  function reset() {
    searchInput.value = createOrderSearchInput()
    searched.value = false
  }

  return { searchInput, searched, setSearched, clearSearchInput, reset }
})
```

### 4.6 ルート（`src/features/order/routes.ts`）

```ts
/**
 * 受注業務のルート定義（方針書 3 章）。
 *
 * @packageDocumentation
 */
import type { RouteRecordRaw } from 'vue-router'

/**
 * 受注業務のルート（検索 → 一覧 → 詳細）。
 *
 * | name | パス | 戻り先（meta.parent） |
 * | --- | --- | --- |
 * | `order-search` | `/order/search` | home |
 * | `order-list` | `/order/list` | order-search |
 * | `order-detail` | `/order/:orderNo`（props で渡す） | order-list |
 *
 * どれも `meta.feature: 'order'`。別の業務へ移ると受注ストアが reset される。
 */
export const orderRoutes: RouteRecordRaw[] = [
  {
    path: '/order/search',
    name: 'order-search',
    component: () => import('./pages/search/index.vue'),
    meta: { feature: 'order', title: '受注検索', parent: 'home' },
  },
  {
    path: '/order/list',
    name: 'order-list',
    component: () => import('./pages/list/index.vue'),
    meta: { feature: 'order', title: '受注一覧', parent: 'order-search' },
  },
  {
    path: '/order/:orderNo',
    name: 'order-detail',
    component: () => import('./pages/detail/index.vue'),
    props: true,
    meta: { feature: 'order', title: '受注詳細', parent: 'order-list' },
  },
]
```

### 4.7 業務の登録（`src/features/order/index.ts`）

紐づけ画面を使う業務は、ここで `registerOrderLink()` も呼ぶ（5.7）。

```ts
/**
 * 受注業務の登録（業務の入口）。
 *
 * @packageDocumentation
 */
import { registerFeatureReset } from '@/router/featureReset'
import { useOrderResponseStore } from './responseStore'
import { useOrderUiStore } from './uiStore'

/**
 * 受注業務の登録（main.ts から features/index.ts 経由で 1 回だけ呼ばれる）。
 *
 * - 別の業務へ移るときに受注のストア（レスポンス用・UI 用の両方）を reset する処理を登録する（方針書 6.4）
 */
export function registerOrderFeature(): void {
  registerFeatureReset('order', () => {
    useOrderResponseStore().reset()
    useOrderUiStore().reset()
  })
}
```

### 4.8 検索画面（`pages/search/`・`composables/useOrderSearchPage.ts`）

`features/order/composables/useOrderSearchPage.ts`

```ts
/**
 * 受注検索画面の画面ロジック（方針書 9 章）。
 *
 * @packageDocumentation
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import type { VForm } from 'vuetify/components'
import { rules, type Rule } from '@/shared/rules'
import { openScan, useScanResult } from '@/shared/scan/useScan'
import type { GetOrdersParams } from '@/api/client/model'
import { searchOrders } from '../api'
import { useOrderResponseStore } from '../responseStore'
import { useOrderUiStore } from '../uiStore'
import { ORDER_STATUS_OPTIONS, type OrderSearchInput } from '../types'

/** 受注番号の読み取り結果の受け取り先（`<画面>.<項目>` の形で、アプリ内で一意にする） */
const SCAN_TARGET = 'order-search.orderNo'

/**
 * 検索画面の入力 → 検索のリクエスト（この画面だけで使う変換なので画面ロジックに置く。方針書 5.3）。
 *
 * 空文字・null の項目は条件に含めない（undefined にする）。日付は 'YYYY/MM/DD' でも 'YYYY-MM-DD' に揃える。
 *
 * @param cond - 検索画面の入力項目
 * @returns 検索のリクエスト
 */
function toOrdersParams(cond: OrderSearchInput): GetOrdersParams {
  return {
    orderNo: cond.orderNo || undefined,
    customerName: cond.customerName || undefined,
    status: cond.status ?? undefined,
    orderedFrom: cond.orderedFrom ? cond.orderedFrom.replaceAll('/', '-') : undefined,
  }
}

/**
 * 受注検索画面のロジック。
 *
 * - 入力条件は UI 用ストアの Input をそのまま v-model に使う（一覧から戻っても条件が残る。方針書 6.3）。
 * - 「検索」で入力チェックし、OK なら入力をリクエストに変換して検索し、結果（レスポンスのまま）をレスポンス用ストアに入れ、一覧へ進む。
 * - 受注番号は読み取り画面（バーコード／QR）からも入力できる。
 *
 * @returns 表示に使う値と操作。
 * - `form` … フォームの参照（入力チェックに使う）
 * - `condition` … 検索条件（v-model 先）
 * - `statuses` … 状態の選択肢
 * - `fieldRules` … 項目ごとの入力チェック
 * - `loading` … 検索中か
 * - `onClear()` … フッターの「クリア」。条件を初期値に戻す
 * - `onSearch()` … 検索する
 * - `onScanOrderNo()` … 受注番号の読み取り画面を開く
 */
export function useOrderSearchPage() {
  // 1. 依存
  const router = useRouter()
  const responses = useOrderResponseStore()
  const ui = useOrderUiStore()
  const { searchInput: condition } = storeToRefs(ui)

  // 2. 状態
  /** フォームの参照（入力チェックに使う） */
  const form = ref<VForm>()
  /** 検索中か（二重押しを防ぎ、検索ボタンを処理中表示にする） */
  const loading = ref(false)

  // 3. 算出
  /** 項目ごとの入力チェック */
  const fieldRules: Readonly<Record<'orderNo' | 'customerName' | 'orderedFrom', Rule[]>> = {
    orderNo: [rules.maxLength(20)],
    customerName: [rules.maxLength(50)],
    orderedFrom: [rules.date()],
  }

  // 4. 関数
  /** クリア。検索条件を初期値に戻し、エラー表示も消す */
  function onClear() {
    ui.clearSearchInput()
    form.value?.resetValidation()
  }

  /** 検索。入力チェック → 検索 → 結果をレスポンス用ストアへ → 一覧へ */
  async function onSearch() {
    if (loading.value || !form.value) return
    const { valid } = await form.value.validate()
    if (!valid) return
    loading.value = true
    const result = await searchOrders(toOrdersParams(condition.value))
    loading.value = false
    if (!result.ok) return // 失敗の通知は callApi が済ませている
    responses.setListItems(result.data.items)
    ui.setSearched(true)
    router.push({ name: 'order-list' })
  }

  /** 受注番号の読み取り画面を開く */
  function onScanOrderNo() {
    openScan({ modes: ['barcode', 'qr'], target: SCAN_TARGET, title: '受注番号の読み取り' })
  }

  // 5. ライフサイクル・受け取り
  /** 読み取り画面から戻ったとき: 読み取った受注番号（先頭の 1 件）を受注番号欄に入れる */
  useScanResult(SCAN_TARGET, (result) => {
    condition.value.orderNo = result.items[0]?.value ?? ''
  })

  // 6. return
  return { form, condition, statuses: ORDER_STATUS_OPTIONS, fieldRules, loading, onClear, onSearch, onScanOrderNo }
}
```

`features/order/pages/search/index.vue`

```vue
<script setup lang="ts">
/**
 * 受注検索画面（`/order/search`。方針書 9 章）。
 *
 * 条件は 4 項目なのでアコーディオンでグループ化しない（5 項目以上なら方針書 9.1 のとおりグループに分ける）。
 * 受注番号は入力欄右のアイコンから読み取り画面で読める。フッターの「検索」で入力チェックしてから検索し、一覧へ進む。
 * ロジックは composables/useOrderSearchPage.ts（useOrderSearchPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseTextField from '@/components/ui/BaseTextField.vue'
import { useOrderSearchPage } from '../../composables/useOrderSearchPage'

const { form, condition, statuses, fieldRules, loading, onClear, onSearch, onScanOrderNo } = useOrderSearchPage()
</script>

<template>
  <MainLayout>
    <template #header>
      <MainHeader :loading="loading" />
    </template>

    <v-form ref="form" @submit.prevent="onSearch">
      <BaseTextField
        v-model="condition.orderNo"
        label="受注番号"
        placeholder="入力または読み取り"
        :rules="fieldRules.orderNo"
        append-inner-icon="mdi-barcode-scan"
        @click:append-inner="onScanOrderNo"
      />
      <BaseTextField v-model="condition.customerName" label="顧客名" :rules="fieldRules.customerName" />
      <BaseSelect v-model="condition.status" label="状態" :options="statuses" clearable />
      <BaseTextField
        v-model="condition.orderedFrom"
        label="受注日（から）"
        placeholder="YYYY/MM/DD"
        :rules="fieldRules.orderedFrom"
      />
    </v-form>

    <template #footer>
      <FooterHome />
      <FooterAction icon="mdi-eraser" label="クリア" @click="onClear" />
      <FooterAction icon="mdi-magnify" label="検索" primary :loading="loading" @click="onSearch" />
    </template>
  </MainLayout>
</template>
```

### 4.9 一覧画面（`pages/list/`・`composables/useOrderListPage.ts`）

`features/order/listFields.ts`（カードに出す項目。`role: 'title'` / `'subtitle'` が見出し、それ以外が本文の行）

```ts
/**
 * 受注一覧のカードの表示項目（方針書 10.1）。
 *
 * @packageDocumentation
 */
import type { CardField } from '@/components/ui/CardList'
import type { OrderListItemView } from './types'

/** 受注一覧のカードに出す項目（増減・並べ替えはこの配列だけを変える。方針書 10.1） */
export const orderListFields: CardField<OrderListItemView>[] = [
  { key: 'customerName', label: '顧客名', role: 'title' },
  { key: 'orderNo', label: '受注番号', role: 'subtitle' },
  { key: 'orderedDate', label: '受注日' },
  { key: 'statusLabel', label: '状態' },
  { key: 'amountText', label: '金額' },
]
```

`features/order/composables/useOrderListPage.ts`

```ts
/**
 * 受注一覧画面の画面ロジック（方針書 10 章）。
 *
 * @packageDocumentation
 */
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useOrderResponseStore } from '../responseStore'
import { useOrderUiStore } from '../uiStore'
import type { OrderListItemView } from '../types'
import { toListItemView } from '../converters'
import { orderListFields } from '../listFields'

/**
 * 受注一覧画面のロジック。レスポンス用ストアの検索結果をカード用の View に変換して出し、押されたカードの詳細へ進む。
 *
 * @remarks
 * 検索結果はレスポンス用ストアに入っているので、一覧では通信しない（詳細から戻っても再検索しない）。
 *
 * @returns 表示に使う値と操作。
 * - `rows` … 一覧カード（レスポンス用ストアの listItems を View に変換したもの）
 * - `searched` … 検索済みか（UI 用ストア。未検索で開かれたときの表示に使う）
 * - `fields` … カードの表示項目（listFields.ts）
 * - `onSelect(item)` … カードが押されたとき。その受注の詳細へ進む
 */
export function useOrderListPage() {
  // 1. 依存
  const router = useRouter()
  const responses = useOrderResponseStore()
  const { searched } = storeToRefs(useOrderUiStore())

  // 3. 算出
  /** 一覧カード（レスポンス用ストアの検索結果を View に変換。ストアが変われば作り直される） */
  const rows = computed<OrderListItemView[]>(() => responses.listItems.map(toListItemView))

  // 4. 関数
  /** カードが押されたら、その受注の詳細へ進む */
  function onSelect(item: OrderListItemView) {
    router.push({ name: 'order-detail', params: { orderNo: item.orderNo } })
  }

  // 6. return
  return { rows, searched, fields: orderListFields, onSelect }
}
```

`features/order/pages/list/index.vue`

```vue
<script setup lang="ts">
/**
 * 受注一覧画面（`/order/list`。方針書 10 章）。
 *
 * 検索結果をカード型の一覧（CardList）で出し、カードを押すとその受注の詳細へ進む。
 * 検索せずに開いたとき（再読み込みなど）は、0 件ではなく検索を促す表示にする。
 * ロジックは composables/useOrderListPage.ts（useOrderListPage）、表示項目は features/order/listFields.ts。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import CardList from '@/components/ui/CardList.vue'
import { useOrderListPage } from '../../composables/useOrderListPage'

const { rows, searched, fields, onSelect } = useOrderListPage()
</script>

<template>
  <MainLayout>
    <!-- 検索せずに開いたとき（再読み込みなど）は 0 件ではなく検索を促す -->
    <v-alert v-if="!searched" type="info" variant="tonal" text="検索画面で条件を指定して検索してください" />
    <CardList v-else :items="rows" :fields="fields" item-key="orderNo" @select="onSelect" />

    <template #footer>
      <FooterHome />
      <FooterNav icon="mdi-magnify" label="検索" :to="{ name: 'order-search' }" />
    </template>
  </MainLayout>
</template>
```

### 4.10 詳細画面（表示のみ。`pages/detail/`・`composables/useOrderDetailPage.ts`）

編集が必要な詳細は 5.5 を見る。

`features/order/composables/useOrderDetailPage.ts`

```ts
/**
 * 受注詳細画面の画面ロジック（表示のみ。方針書 11 章）。
 *
 * @packageDocumentation
 */
import { computed, onMounted, watch } from 'vue'
import { getOrderDetail } from '../api'
import { useOrderResponseStore } from '../responseStore'
import type { OrderDetailView } from '../types'
import { toDetailView } from '../converters'

/** 表示する 1 行（項目名: 値） */
export interface OrderDetailRow {
  /** 項目名 */
  readonly label: string
  /** 値（整形済み。未設定は '-'） */
  readonly value: string
}

/**
 * 詳細に出す行を作る（並べる順にする）。
 *
 * @param view - 受注詳細
 * @returns 表示する行
 */
function toRows(view: OrderDetailView): OrderDetailRow[] {
  return [
    { label: '受注番号', value: view.orderNo },
    { label: '受注日', value: view.orderedDate },
    { label: '状態', value: view.statusLabel },
    { label: '金額', value: view.amountText },
    { label: '備考', value: view.noteText },
  ]
}

/**
 * 受注詳細画面のロジック（表示のみ）。画面を開いたときに詳細を取得してレスポンス用ストアに入れ、それを View に変換して出す。
 *
 * 編集が必要になったら、顧客詳細（features/customer/detail）と同じく表示モード⇔編集モードの切り替えにする（方針書 11 章）。
 *
 * @param props - 画面の props（`orderNo`=受注番号。ルートの `:orderNo`）
 * @returns 表示に使う値と操作。
 * - `view` … 表示中の受注詳細（読み込み中・別の受注のデータなら null）
 * - `rows` … 表示する行
 */
export function useOrderDetailPage(props: { orderNo: string }) {
  // 1. 依存
  const store = useOrderResponseStore()

  // 3. 算出
  /** ストアの詳細（レスポンス）を View に変換する。別の受注のもの（前に開いた受注）なら出さない */
  const view = computed<OrderDetailView | null>(() =>
    store.detail?.orderNo === props.orderNo ? toDetailView(store.detail) : null,
  )
  /** 表示する行（読み込み前は空） */
  const rows = computed(() => (view.value ? toRows(view.value) : []))

  // 4. 関数
  /**
   * 受注詳細を読み込んで、レスポンスのままレスポンス用ストアに入れる。
   *
   * @param orderNo - 受注番号
   */
  async function load(orderNo: string) {
    const result = await getOrderDetail(orderNo)
    if (result.ok) store.setDetail(result.data)
  }

  // 5. ライフサイクル
  /** 画面表示時: 受注詳細を読み込む */
  onMounted(() => load(props.orderNo))
  /** 受注番号が変わったとき: 同じ画面のまま別の受注に切り替わった（ルートの再利用）ので読み直す */
  watch(
    () => props.orderNo,
    (orderNo) => load(orderNo),
  )

  // 6. return
  return { view, rows }
}
```

`features/order/pages/detail/index.vue`

```vue
<script setup lang="ts">
/**
 * 受注詳細画面（`/order/:orderNo`。方針書 11 章）。表示のみ。
 *
 * 見出しに顧客名、その下に項目名と値を 1 行ずつ並べる。ロジックは composables/useOrderDetailPage.ts（useOrderDetailPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterNav from '@/layouts/MainLayout/FooterNav.vue'
import { useOrderDetailPage } from '../../composables/useOrderDetailPage'

const props = defineProps<{
  /** 受注番号（ルートの :orderNo がそのまま渡る） */
  orderNo: string
}>()
const { view, rows } = useOrderDetailPage(props)
</script>

<template>
  <MainLayout>
    <v-card v-if="view" variant="outlined">
      <v-card-item>
        <v-card-title>{{ view.customerName }}</v-card-title>
      </v-card-item>
      <v-list density="compact">
        <v-list-item v-for="row in rows" :key="row.label">
          <div class="text-body-small text-medium-emphasis">{{ row.label }}</div>
          <div class="text-body-large text-pre-wrap">{{ row.value }}</div>
        </v-list-item>
      </v-list>
    </v-card>

    <template #footer>
      <FooterHome />
      <FooterNav icon="mdi-format-list-bulleted" label="一覧" :to="{ name: 'order-list' }" />
    </template>
  </MainLayout>
</template>
```

---

## 5. パターン集

### 5.1 どの画面にも共通する形

```ts
// composables/useXxxPage.ts の中の順番（方針書 5.2）
export function useXxxPage(props: { id: string }) {
  // 1. 依存（useRouter・ストア・useNotify など）
  // 2. 状態（ref）
  // 3. 算出（computed）
  // 4. 関数（イベントは on〜）
  // 5. ライフサイクル（onMounted・watch・useScanResult・useLeaveGuard）
  // 6. return（テンプレートで使うものだけ）
}
```

```vue
<!-- pages/<画面>/index.vue: <script setup> は「先頭の説明コメント → import → defineProps → useXxxPage の呼び出し」だけ。<style> は書かない -->
<script setup lang="ts">
/**
 * ○○画面（`/xxx`。方針書 n 章）。何を表示し、何ができる画面か。
 * ロジックは composables/useXxxPage.ts（useXxxPage）。
 */
import MainLayout from '@/layouts/MainLayout/MainLayout.vue'
import MainHeader from '@/layouts/MainLayout/MainHeader.vue'
import FooterHome from '@/layouts/MainLayout/FooterHome.vue'
import FooterAction from '@/layouts/MainLayout/FooterAction.vue'
import { useXxxPage } from '../../composables/useXxxPage'

const props = defineProps<{
  /** ルートの :id */
  id: string
}>()
const { title, saving, onSave } = useXxxPage(props)
</script>

<template>
  <MainLayout>
    <!-- header: 戻る＋タイトル（省略すると route.meta.title で出る） -->
    <template #header>
      <MainHeader :title="title" />
    </template>

    <!-- main: UI 部品・業務の部品を並べる -->
    …

    <!-- footer: 部品を最大 5 個 -->
    <template #footer>
      <FooterHome />
      <FooterAction icon="mdi-content-save" label="保存" primary :loading="saving" @click="onSave" />
    </template>
  </MainLayout>
</template>
```

- ストアの値をテンプレートで使うときは `storeToRefs(store)` で取り出す（分割代入しても反応性が切れない）。setter は `store.setXxx()` で呼ぶ
- ヘッダーのタイトルを状態で変えるときは `#header` の `MainHeader` に `:title="title"` を渡す（例: 顧客詳細の「（編集中）」）
- 通信中のプログレスバーは `callApi` が自動で出す。ボタンの「くるくる」は `FooterAction` の `loading` で出す

### 5.2 フッター（部品を並べる。方針書 4.6）

| 部品 | 使いどころ | 例 |
| --- | --- | --- |
| `FooterHome` | ホームへ | `<FooterHome />` |
| `FooterNav` | 画面遷移 | `<FooterNav icon="mdi-magnify" label="検索" :to="{ name: 'order-search' }" />` |
| `FooterAction` | 画面の関数を呼ぶ | `<FooterAction icon="mdi-content-save" label="保存" primary :loading="saving" :disabled="!isDirty" @click="onSave" />` |
| `FooterSheet`＋`SheetItem` | 押すとボトムシートでメニュー（使用頻度の低い操作をまとめる）。行は `:to` で遷移、`@click` で関数 | `<FooterSheet icon="mdi-dots-horizontal" label="その他"><SheetItem icon="mdi-history" label="履歴" @click="onHistory" /></FooterSheet>` |

- 最大 5 個。主操作（`primary`）は 1 画面 1 つ。左端は基本 `FooterHome`
- 部品は `@/layouts/MainLayout/` から import する
- モードで丸ごと変えるときは `#footer` を `v-if` / `v-else` で 2 つ書く（`src/features/customer/pages/detail/index.vue`）

### 5.3 検索画面: 条件が 5 項目以上ならアコーディオン（方針書 9.1）

4 項目以下は 4.8 のように並べるだけ。5 項目以上は 4 項目ずつグループに分け、`BaseAccordion` / `BaseAccordionPanel` で開閉する。開閉状態はページのモデル（`openGroups`）に持つ。実例は `src/features/customer/components/CustomerConditionForm.vue`（PoC。入力済み件数・入力チェック NG のグループを開く処理はまだない）。

選択肢は PoC では `sampleData.ts` にべた書きする。データ層を分けた後は、業務 API にマスタ取得（キャッシュ付き）を置き、画面の `onMounted` で「ストアになければ取得」する。

### 5.4 一覧画面（CardList。方針書 10 章）

- 一覧では通信しない。検索画面が結果をレスポンス用ストアに入れ、一覧はそれを `computed` で View にして出すだけ（詳細から戻っても再検索しない）
- `searched` が false（再読み込みなどで検索せずに開いた）のときは、0 件ではなく「検索してください」を出す
- 表示項目の増減・並べ替えは `listFields.ts` の配列だけを変える。値の整形は View への変換（`converters.ts` の `toListItemView`）で済ませる（どうしても表示の直前でしたいときは `CardField.format`）

### 5.5 詳細画面: 表示モード⇔編集モード（方針書 11 章）

編集できる詳細は、画面遷移せず 1 画面でモードを切り替える。PoC の実例は `src/features/customer/composables/useCustomerDetailPage.ts`（`model.input` があれば編集モード、キャンセル／保存のみ）。データ層を分けた後は次の形にする:

- 状態: `mode`（`'view' | 'edit'`）、`input`（編集中の値）、`original`（編集開始時の値）。**編集中の値はストアに入れない**（保存に成功した詳細だけレスポンス用ストアの `setDetail()`）
- 編集開始: `create<業務>DetailInput(view)` で `input` と `original` を作る
- 変更あり判定: `isDirty = isEditing && JSON.stringify(input) !== JSON.stringify(original)`
- フッター: 表示モード「ホーム／一覧／編集…」、編集モード「キャンセル／元に戻す／保存」
- 変更ありのキャンセルは `await useConfirm()('変更を破棄しますか？', { kind: 'danger', okText: '破棄' })`、画面離脱は `useLeaveGuard(isDirty)` で確認
- 保存成功で `notify.success('保存しました')` → 表示モードへ。失敗時は何もしない（callApi が通知済み。入力を残して編集モードのまま）

### 5.6 読み取り画面を呼ぶ（バーコード／QR／文字／RFID。方針書 12.2）

```ts
import { openScan, useScanResult } from '@/shared/scan/useScan'

/** 受け取り先のキー。`<画面>.<項目>` の形でアプリ内で一意にする */
const SCAN_TARGET = 'order-search.orderNo'

function onScanOrderNo() {
  openScan({ modes: ['barcode', 'qr'], target: SCAN_TARGET, title: '受注番号の読み取り' })
}

// 5. ライフサイクルの位置に書く。画面に戻ったとき自分宛ての結果があれば 1 回だけ呼ばれる
useScanResult(SCAN_TARGET, (result) => {
  condition.value.orderNo = result.items[0]?.value ?? ''
})
```

```vue
<BaseTextField v-model="condition.orderNo" label="受注番号"
  append-inner-icon="mdi-barcode-scan" @click:append-inner="onScanOrderNo" />
```

- 複数件読むときは `multiple: true` にし、`result.items` を全部使う。RFID は `modes: ['rfid']`（常に複数）
- 読み取り画面へ行って戻っても入力が消えないのは、入力がストアにあり、読み取り画面が `meta.common` だから。**読み取りを呼ぶ画面の入力は、画面の `ref` ではなく UI 用ストアに置く**（画面の `ref` は戻ったときに作り直される）

### 5.7 紐づけ画面を使う（方針書 12.7）

読み取った値を業務の ID に紐づける業務だけ。

1. 業務 API に `verifyOrderNo(id): Promise<ApiResult<string>>`（存在確認。表示名を返す。`callApi(..., { notify: false })`）と `linkOrderTags(id, items): Promise<ApiResult<void>>` を作る
2. `features/order/link.ts` で登録し、`index.ts` から呼ぶ（`features/customer/link.ts` が実例）

```ts
registerLinkHandler('order', { idLabel: '受注番号', verify: verifyOrderNo, save: linkOrderTags })
```

3. 呼ぶ側: `openScan({ modes: ['rfid'], multiple: true, target: 'order-detail.link', link: { kind: 'order', idValue: props.orderNo } })`

### 5.8 通知・確認・入力チェック

| したいこと | 使うもの |
| --- | --- |
| 完了・お知らせ | `const notify = useNotify()` → `notify.success('保存しました')` / `notify.info('準備中です')` |
| 確認ダイアログ | `const confirm = useConfirm()` → `if (!(await confirm('削除しますか？', { kind: 'danger', okText: '削除' }))) return` |
| 通信エラー | 何もしない（`callApi` が通知する）。独自に扱うときだけ `callApi(..., { notify: false })` |
| 入力チェック | `import { rules, type Rule } from '@/shared/rules'` → `[rules.required(), rules.maxLength(20)]`。ほかに `minLength` `digits` `numeric` `alphanumeric` `katakana` `phone` `email` `date` `range` |

ダイアログ・スナックバーは `App.vue` の `AppNotifier`（`src/shared/notify/`）が出す。ただし持ち出し用の PoC 画面（0.1）は `useNotify` を使わず、ページに `BaseSnackbar` を置いて v-model で出す。

### 5.9 部品が足りないとき

- 使える `Base〜` は `src/components/ui/` を見る（一覧は方針書 8.2）。`v-container` `v-row` `v-col` `v-card` `v-list` `v-list-item` `v-alert` `v-divider` `v-form` などレイアウト用は直接使ってよい（8.3）
- 足りない操作部品（日付ピッカーなど）は `components/ui/Base〜.vue` を新しく作る（作り方は方針書 8.4）。PR に「共通部品の追加」と書く
- その業務だけで使う部品は `features/<業務>/components/` に置く（`CustomerDetailItem.vue` のように props で受けて表示するだけ。入力する部品は値を `v-model`（`defineModel`）で受け取り、props を直接書き換えない。方針書 6.5）

---

## 6. TSDoc の最低限（方針書 16 章・`.claude/rules/documentation.md`）

- `.ts` の先頭（import より前）に何のファイルかを書き、`@packageDocumentation` で締める
- export するもの（関数・interface・type・定数）すべてに `/** */`。interface はプロパティ 1 つずつ
- `useXxxPage()` は `@returns` に戻り値のメンバーを 1 行ずつ全部書く。ストアも同じ
- `useXxxPage()`・ストアの中の関数、状態（`ref`）、算出値（`computed`）、`watch`・`onMounted`・`useScanResult` などの呼び出しにも、直前に 1 行の `/** */`（`watch` などは「いつ: 何をするか」の形）。仕様書の「画面ロジック詳細」に載る
- `.vue` は `<script setup>` の先頭に画面の説明、`defineProps` の各項目にも説明。`.vue` では `{@link}` を使わない
- 書けたかどうかは `npm run docs:check` が教えてくれる（抜けがあると一覧が出て失敗する）

---

## 7. チェックリスト

作り終えたら上から順に確かめる。

**構成**
- [ ] 画面は `pages/<画面>/index.vue` と `composables/useXxxPage.ts` の 2 ファイル。`.vue` にロジック・`<style>` がない
- [ ] `MainLayout` でラップし、header は `MainHeader`、フッターは `#footer` に部品（5 個まで、主操作の `primary` は 1 つ）
- [ ] `v-btn` `v-text-field` などを画面で直接使っていない（`Base〜` を使っている）
- [ ] 業務の部品は `features/<業務>/components/` にあり、値はページから `v-model` で受け取っている（部品が値・判定ロジックを持っていない）
- [ ] 通信は業務 API 経由（画面から `api/client/` の関数や `callApi` を直接呼んでいない）。画面ロジックが通信用の型を使うときは `import type` だけ。`.vue` とテンプレートには通信用の型を出さず View を渡している
- [ ] ストアに通信・変換・入力チェックがない。レスポンスはレスポンス用ストアに通信用の型のまま、画面をまたぐ UI の状態は UI 用ストアに置き、混ぜていない。業務 API に型の変換がない。新しい state を足したら `reset()` にも足した
- [ ] 別の `features/` を import していない
- [ ] ルートに `meta.feature`（業務内で同じ値）・`title`・`parent` がある。ケース A は `features/index.ts`・`router/routes.ts` に登録し、メニューにボタンを足した
- [ ] 関数 50 行・ファイル 300 行の目安を超えていない（コメント行は数えない）

**コマンド**
- [ ] `npm run build`（型チェック込み）が通る
- [ ] `npm run docs:check`（TSDoc の抜け）が通る

**シーケンス図**
- [ ] 画面のイベント（初期表示・フッターの各操作・保存・離脱など）ごとに `docs/sequences/<画面>/<イベント>.md` を足し、画面の `README.md`（イベント一覧）と `docs/sequences/README.md` の表に載せた（書き方は [docs/sequences/README.md](../sequences/README.md)）

**画面操作**（`npm run dev` → ブラウザをスマホ幅で開く。初回は vite の依存最適化でリロードが入るので 2 回目から信用する）
- [ ] メニュー（または遷移元）から開ける。ヘッダーの「戻る」で戻れる。URL を直接開いて「戻る」を押しても `parent` へ戻る
- [ ] 検索 → 一覧 → 詳細 → 一覧 → 検索と戻っても、条件と結果が残っている
- [ ] 別の業務へ移ってから戻ると、条件と結果が消えている（reset）
- [ ] 入力チェック NG のときに先へ進まない。0 件のとき「該当するデータがありません」が出る
- [ ] 読み取りを使う画面は、読み取り → 確定で入力欄に値が入り、ほかの入力が消えていない
- [ ] 編集のある画面は、変更ありのキャンセル・離脱で確認が出る
- [ ] ブラウザのコンソールにエラーが出ていない

---

## 8. よくある間違い

| 症状 | 原因と直し方 |
| --- | --- |
| 一覧から検索に戻ると条件が消える | 条件を画面の `ref` に持っている → UI 用ストアの `searchInput` を `storeToRefs` で v-model に使う |
| 読み取りから戻ると入力が消える | 同上。読み取り画面は別ルートなので、画面の `ref` は作り直される |
| 別の業務から戻っても前の結果が残る | `index.ts` の `registerFeatureReset` の業務名と、ルートの `meta.feature` が違う／登録を `features/index.ts` に足していない／`reset()` に新しい state を足していない |
| ストアを分割代入したら画面が更新されない | `const { listItems } = useXxxStore()` ではなく `storeToRefs(store)` を使う |
| 通信エラーで通知が 2 回出る | `callApi` が通知済みなのに画面でも `notify.error()` している → `if (!result.ok) return` だけにする |
| 詳細で前に開いたデータが一瞬出る | レスポンス用ストアの `detail` の ID と props の ID を比べて、違えば null にする（4.10 の `view`） |
| `docs:check` が「ドキュメントがありません」で落ちる | 一覧に出た宣言に `/** */` を書く。interface のプロパティ・関数の引数も対象 |

---

## 9. Claude に頼むとき

Claude Code では `/new-screen` コマンドでこの手引きどおりに作らせられる（`.claude/commands/new-screen.md`）。

```
/new-screen 受注業務を追加。検索（受注番号・顧客名・状態・受注日）→一覧→詳細（表示のみ）。受注番号はバーコードで読みたい
/new-screen 顧客詳細の「来店履歴」から開く来店履歴の一覧画面を足す
```

Claude はこの手引きと方針書を読み、ケースを判定して作るファイルを示してから実装し、7 章のチェックリストを通して報告する。仕様がはっきりしない点（項目・遷移・フッターの操作）は、方針書と既存の顧客業務に合わせて決め、「決めたこと」として報告する。
