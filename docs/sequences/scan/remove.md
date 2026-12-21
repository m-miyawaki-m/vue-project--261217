# 読み取り: 結果の行の削除

**概要**: 行の削除アイコンで、その行を一覧から除く。

**前提**: 一覧に 1 件以上ある。読み取り中（`busy`）は無効。

**関係する関数**
- `useScanPage().onRemove`（`src/features/scan/composables/useScanPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>scan/pages
  participant L as 画面ロジック<br>useScanPage()

  U->>V: 行の削除アイコン（click.stop で行の押下とは別）
  V->>L: onRemove(index)
  L->>L: editingIndex = null
  L->>L: items から index の行を除く
  L-->>V: 件数・一覧を更新
  alt 0 件になった
    V-->>U: 「「読み取り」を押してください」、確定は無効
  else
    V-->>U: 残りの一覧
  end
```

**例外・分岐**
- 確認ダイアログは出さない。
