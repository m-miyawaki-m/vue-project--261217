# Home: メニュー（業務）を押す

**概要**: 押したメニューに `to` があればその業務の最初の画面へ。なければ「準備中」をスナックバーで知らせる。

**前提**: Home を表示中。今 `to` があるのは「顧客」だけ（受注・在庫・実績は準備中）。

**関係する関数**
- `useHomePage().onSelect`（`src/features/home/composables/useHomePage.ts`）
- `useNotify().info`（`src/shared/notify/useNotify.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>home/pages
  participant L as 画面ロジック<br>useHomePage()
  participant R as ルーター
  participant N as 通知<br>notifyStore

  U->>V: メニューのカードを押す
  V->>L: onSelect(item)
  alt item.to あり（顧客）
    L->>R: router.push({ name: 'customer-search' })
    R-->>U: 顧客検索を表示（初期表示は customer-search/mounted.md）
  else item.to なし（受注・在庫・実績）
    L->>N: info('受注は準備中です')
    N-->>U: スナックバー
  end
```

**例外・分岐**
- 業務を追加したら `menuItems.ts` に `to` を足すだけで遷移するようになる。
