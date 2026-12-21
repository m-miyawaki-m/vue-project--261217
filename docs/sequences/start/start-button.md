# App: 「開始」ボタン

**概要**: 「開始」で Home（メニュー）へ進む。`replace` なので、Home で端末の戻るを押しても App 画面に戻らない。

**前提**: App 画面を表示中。

**関係する関数**
- `useAppStartPage().onStart`（`src/features/start/composables/useAppStartPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>start/pages
  participant L as 画面ロジック<br>useAppStartPage()
  participant R as ルーター

  U->>V: 「開始」を押す（BaseButton）
  V->>L: onStart()
  L->>R: router.replace({ name: 'home' })
  R-->>U: Home（メニュー）を表示
```

**例外・分岐**
- なし（通信しない）。
