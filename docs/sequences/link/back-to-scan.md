# 紐づけ: 「読み取りに戻る」

**概要**: 読み取り画面へ 1 つ戻る。入力中の ID と（削除を反映した）一覧は、離脱時にストアへ置いて読み取り画面に引き継ぐ。

**前提**: handler がある。登録中は無効。

**関係する関数**
- `useLinkPage().onBackToScan` と `onBeforeRouteLeave`（`src/features/link/composables/useLinkPage.ts`）
- 読み取り側の引き継ぎ: `useScanPage()` の `items` 初期値（[scan/open.md](../scan/open.md)）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useLinkPage()
  participant SS as ストア<br>useScanStore
  participant R as ルーター
  participant SV as 読み取り画面<br>useScanPage()

  U->>PF: 「読み取りに戻る」を押す
  PF->>L: onBackToScan()
  L->>R: router.back()
  R->>L: onBeforeRouteLeave（finished = false）
  L->>SS: setLink({ ...request, idValue: 入力中の ID }, items)
  R->>SV: 読み取り画面を作り直す
  SV->>SS: request.link あり、linkRequest あり → items = [...linkItems]
  SV-->>U: 前の一覧のまま読み取りを続けられる
  Note over SV: 「紐づけへ」で linkRequest（入力済み ID 付き）をそのまま使う
```

**例外・分岐**
- ヘッダーの「戻る」・端末の戻るでも同じ（離脱時の処理が同じため）。
