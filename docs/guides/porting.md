# 画面を別のプロジェクトへ持っていく手順

## 概要（先に結論）

- `src/layouts/`・`src/components/ui/`・`src/features/home/`・`src/features/customer/`（`index.ts`・`link.ts` を除く）をコピーし、向こうのルーターに `homeRoutes`・`customerRoutes` を足すだけで動く。
- これらは vue・vue-router・vuetify だけを使う（このプロジェクトの通知・通信・ストアは呼ばない）。`npm run check:portable` で確かめている（方針書 2.1）。
- 2026-12-21 に、空の Vite プロジェクトへコピーして `vue-tsc` とビルドが通り、メニュー → 検索 → 一覧 → 詳細 → 編集・保存、ヘルプが動くことを確かめた。

## 1. 受け側に必要なもの

| もの | 内容 |
| --- | --- |
| パッケージ | `vue`（3.5）・`vuetify`（4.4）・`@mdi/font`・`vue-router`（4） |
| Vuetify | `createVuetify()` を `use` 済み（部品は `vite-plugin-vuetify` の自動 import、または `vuetify/components` の全登録のどちらでもよい）。アイコンは mdi |
| 別名 `@` | `@` → `src`（`vite.config.ts` の `resolve.alias` と `tsconfig` の `paths`） |
| レイアウト | `App.vue` が `<v-app><router-view /></v-app>` の形（MainLayout は `v-app-bar`・`v-main`・`v-footer` を使うため） |
| ルート名 | `home`（フッターのホーム・戻る先がないとき）。`scan`（メニューと顧客コード欄の読み取りボタン）を持っていかないなら、その 2 つのボタンを外す |

## 2. コピーするもの

```
src/layouts/                 … MainLayout・MainHeader・フッター部品
src/components/ui/           … Base〜・CardList・types.ts
src/features/home/           … メニュー
src/features/customer/       … pages・components・composables・types.ts・condition.ts・sampleData.ts・routes.ts
                               （index.ts・link.ts はこのプロジェクトの紐づけ画面への登録なので不要）
```

## 3. ルートを足す

```ts
// 向こうのプロジェクトの router（例）
import { createRouter, createWebHashHistory } from 'vue-router'
import { homeRoutes } from '@/features/home/routes'
import { customerRoutes } from '@/features/customer/routes'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [{ path: '/', redirect: '/home' }, ...homeRoutes, ...customerRoutes /* 向こうのルート */],
})
```

`meta.title`（ヘッダーのタイトル）と `meta.parent`（履歴がないときの戻り先）は、向こうで `RouteMeta` の型を決めていなくても動く（MainHeader が文字列か確かめて使う）。

## 4. 持っていけないもの

- 読み取り（`features/scan`）・紐づけ（`features/link`）: 読み取り機器や紐づけの共通処理（`src/shared/scan`・`src/shared/link`）に頼るため。
- 通知の仕組み（`src/shared/notify` の `useNotify`・`AppNotifier`）・通信（`src/shared/api`）: PoC の画面は使っていないので、なくても動く。
