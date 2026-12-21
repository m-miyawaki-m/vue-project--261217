# 共通: フッターの項目を押す

**概要**: `MainFooter` は項目の `kind` で動きを振り分ける。nav=画面遷移、sheet=ボトムシートを開く、action=画面ロジックの関数を呼ぶ。

**前提**: 画面が `footerItems`（最大 5 個）を `MainLayout` に渡している。`disabled` の項目は押しても何もしない。

**関係する関数**
- `useMainFooter().onItemClick` / `onSheetEntryClick`（`src/layouts/MainLayout/composables/useMainFooter.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>MainFooter.vue
  participant PF as フッター<br>useMainFooter()
  participant L as 画面ロジック<br>useXxxPage()
  participant R as ルーター

  U->>V: フッターの項目を押す
  V->>PF: onItemClick(item)
  alt item.disabled
    PF-->>V: 何もしない
  else kind = 'nav'
    PF->>R: router.push(item.to)
  else kind = 'sheet'
    PF->>PF: activeSheet = item、sheetOpen = true
    PF-->>U: ボトムシート（item.entries）を表示
    U->>V: シートの項目を押す
    V->>PF: onSheetEntryClick(entry)
    PF->>PF: sheetOpen = false
    alt entry.to あり
      PF->>R: router.push(entry.to)
    else entry.onClick あり
      PF->>L: entry.onClick()
    end
  else kind = 'action'
    PF->>L: item.onClick()
  end
```

**例外・分岐**
- 6 個目以降の項目は表示しない（開発時のみコンソールに警告）。
