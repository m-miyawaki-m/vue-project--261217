# 顧客詳細: 「その他」→ 来店履歴／地図

**概要**: 「その他」でボトムシートを開き、「来店履歴を見る」「地図で見る」を選ぶ。どちらも今は「準備中です」を知らせるだけ。

**前提**: 表示モードで詳細を取得済み（未取得なら無効）。

**関係する関数**
- `useMainFooter().onItemClick` / `onSheetEntryClick`（`src/layouts/MainLayout/composables/useMainFooter.ts`）
- `useCustomerDetailPage().onNotReady`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター<br>useMainFooter()
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant N as 通知<br>notifyStore

  U->>PF: 「その他」を押す
  PF->>PF: activeSheet = その他、sheetOpen = true
  PF-->>U: ボトムシート「操作を選択」
  alt 「来店履歴を見る」または「地図で見る」
    U->>PF: 項目を押す
    PF->>PF: sheetOpen = false
    PF->>L: entry.onClick() → onNotReady()
    L->>N: info('準備中です')
    N-->>U: スナックバー
  else シートの外を押す
    PF-->>U: シートが閉じる（何もしない）
  end
```

**例外・分岐**
- 画面ができたら `entries` に `to` を書けば、シートから遷移するようになる。
