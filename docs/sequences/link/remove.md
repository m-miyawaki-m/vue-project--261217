# 紐づけ: 紐づける値の削除

**概要**: 紐づける値の一覧から 1 件除く。0 件になると登録できない。

**前提**: handler があり、値が 1 件以上ある。

**関係する関数**
- `useLinkPage().onRemove`（`src/features/link/composables/useLinkPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>link/pages
  participant L as 画面ロジック<br>useLinkPage()

  U->>V: 行の削除アイコン
  V->>L: onRemove(index)
  L->>L: items から index の行を除く
  alt 0 件になった
    V-->>U: 「紐づける値がありません。「読み取りに戻る」で読み取ってください。」、登録は無効
  else
    V-->>U: 残りの一覧（件数を更新）
  end
```

**例外・分岐**
- 削除した結果は「読み取りに戻る」でも引き継ぐ（[leave.md](leave.md)）。
