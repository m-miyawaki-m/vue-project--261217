# 共通: フッターの項目を押す

**概要**: ページが `#footer` に並べた部品ごとに動きが決まる。`FooterHome` / `FooterNav`=画面遷移、`FooterAction`=画面ロジックの関数を呼ぶ、`FooterSheet`=ボトムシートを開き、中の `SheetItem` で遷移または関数を呼ぶ。

**前提**: ページが MainLayout の `#footer` に部品（最大 5 個）を並べている。`disabled`（`FooterAction` は `loading` も）の項目は押せない。

**関係する部品・関数**
- `FooterNav.vue`・`FooterHome.vue`（v-btn の `to` で遷移）、`FooterAction.vue`（`click` を知らせる）（`src/layouts/MainLayout/`）
- `useFooterSheet()` / `useSheetItem()`（`src/layouts/MainLayout/composables/useFooterSheet.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant F as フッターの部品<br>FooterNav / FooterAction / FooterSheet
  participant S as シートの行<br>SheetItem
  participant L as 画面ロジック<br>useXxxPage()
  participant R as ルーター

  U->>F: フッターの項目を押す
  alt disabled
    F-->>U: 押せない
  else FooterHome / FooterNav
    F->>R: router.push(to)
  else FooterAction
    F->>L: @click → ページの関数（onSearch など）
  else FooterSheet
    F->>F: useFooterSheet().onOpen() … open = true
    F-->>U: ボトムシート（中の SheetItem）を表示
    U->>S: シートの行を押す
    S->>F: useSheetItem().onClick() … close()（open = false）
    alt to あり
      S->>R: router.push(to)
    else to なし
      S->>L: @click → ページの関数
    end
  end
```

**例外・分岐**
- 並べるのは最大 5 個（6 個以上は 5 個目を FooterSheet にまとめる）。
