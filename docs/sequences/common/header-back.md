# 共通: ヘッダーの「戻る」

**概要**: `MainLayout` の「←」を押すと、履歴があれば 1 つ戻り、なければ `meta.parent`（なければ Home）へ進む。

**前提**: `showBack` が true の画面（App 画面・Home 以外）。

**関係する関数**
- `useMainHeader().goBack`（`src/layouts/MainLayout/composables/useMainHeader.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>MainHeader.vue
  participant L as useMainHeader.ts<br>useMainHeader()
  participant R as ルーター

  U->>V: ヘッダーの「←」を押す
  V->>L: goBack()
  alt 履歴がある（window.history.state.back あり）
    L->>R: router.back()
  else 履歴がなく、route.meta.parent がある（URL を直接開いたなど）
    L->>R: router.push({ name: meta.parent })
  else どちらもない
    L->>R: router.push({ name: 'home' })
  end
  Note over R: 離脱ガード（onBeforeRouteLeave）と<br>業務の reset（beforeEach）が走る
  R-->>U: 戻り先の画面
```

**例外・分岐**
- 離れる画面に離脱ガードがあれば、そこで止まることがある（例: [顧客詳細の離脱確認](../customer-detail/leave.md)）。
- 業務をまたぐ移動なら [ストアの reset](feature-reset.md) が走る。
