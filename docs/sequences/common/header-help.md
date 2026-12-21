# 共通: ヘッダーの「ヘルプ」

**概要**: ヘッダー右上の「？」を押すと、その画面のヘルプをダイアログで出す。中身（PDF 表示など）は未定のため、今はページ名と「準備中」だけを出す仮実装。

**前提**: ページの `MainHeader` が `showHelp`（既定 true）。

**関係する関数**
- `useMainHeader().onHelp`（`src/layouts/MainLayout/composables/useMainHeader.ts`）
- `useNotify().alert`（`src/shared/notify/useNotify.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>MainHeader.vue
  participant L as useMainHeader.ts<br>useMainHeader()
  participant N as 通知<br>notifyStore（AppNotifier）

  U->>V: 「ヘルプ」を押す
  V->>L: onHelp()
  L->>N: alert('「顧客検索」のヘルプは準備中です。', 'ヘルプ')
  N-->>U: ダイアログ（OK で閉じる）
```

**例外・分岐**
- ヘルプを出さない画面は `<MainHeader :show-help="false" />` にする。
