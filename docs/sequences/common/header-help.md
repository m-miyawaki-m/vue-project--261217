# 共通: ヘッダーの「ヘルプ」

**概要**: ヘッダー右上の「？」を押すと、その画面のヘルプをダイアログで出す。ダイアログは MainHeader の中に持つ（他のプロジェクトへ持っていってもそのまま動くように、このプロジェクトの通知の仕組みは使わない）。中身（PDF 表示など）は未定のため、今はページ名と「準備中」だけを出す仮実装。

**前提**: ページの `MainHeader` が `showHelp`（既定 true）。

**関係する関数**
- `useMainHeader().onHelp` / `onHelpClose` / `helpOpen`（`src/layouts/MainLayout/composables/useMainHeader.ts`）
- `BaseConfirmDialog`（`src/components/ui/BaseConfirmDialog.vue`。MainHeader の中に置く）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>MainHeader.vue
  participant L as useMainHeader.ts<br>useMainHeader()
  participant N as ダイアログ<br>BaseConfirmDialog

  U->>V: 「ヘルプ」を押す
  V->>L: onHelp()
  L->>L: helpOpen = true
  L->>N: v-model="helpOpen"（文言は「「顧客検索」のヘルプは準備中です。」）
  N-->>U: ダイアログ
  U->>N: OK
  N->>L: @ok → onHelpClose()（helpOpen = false）
```

**例外・分岐**
- ヘルプを出さない画面は `<MainHeader :show-help="false" />` にする。
