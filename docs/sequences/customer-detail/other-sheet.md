# 顧客詳細: 「その他」→ 来店履歴／地図

**概要**: 「その他」でボトムシートを開き、「来店履歴を見る」「地図で見る」を選ぶ。どちらも今は「準備中です」を知らせるだけ。

**前提**: 表示モードで顧客が見つかっている（見つからなければ無効）。

**関係する部品・関数**
- `FooterSheet` / `SheetItem`（`useFooterSheet()` / `useSheetItem()`。`src/layouts/MainLayout/composables/useFooterSheet.ts`）
- `useCustomerDetailPage().onNotReady`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant F as フッター<br>FooterSheet
  participant S as シートの行<br>SheetItem
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant N as BaseSnackbar<br>（ページに置いたもの）

  U->>F: 「その他」を押す
  F->>F: open = true
  F-->>U: ボトムシート「操作を選択」
  alt 「来店履歴を見る」または「地図で見る」
    U->>S: 行を押す
    S->>F: close()（open = false）
    S->>L: @click → onNotReady()
    L->>N: showMessage('準備中です')
    N-->>U: スナックバー
  else シートの外を押す
    F-->>U: シートが閉じる（何もしない）
  end
```

**例外・分岐**
- 画面ができたら `SheetItem` に `:to` を書けば、シートから遷移するようになる。
