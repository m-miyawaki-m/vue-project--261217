# 紐づけ: 画面を離れる

**概要**: 「読み取りに戻る」など読み取り画面へ戻るときは、入力中の ID と一覧をストアに置いて引き継ぐ。登録・キャンセル（`finished`）や情報なしのときは引き継ぎを消す。離脱を止めることはない。

**前提**: 紐づけ画面を表示中。

**関係する関数**
- `useLinkPage()` の `onBeforeRouteLeave`（`src/features/link/composables/useLinkPage.ts`）
- `useScanStore().setLink`

```mermaid
sequenceDiagram
  participant R as ルーター
  participant L as 画面ロジック<br>useLinkPage()
  participant SS as ストア<br>useScanStore

  R->>L: onBeforeRouteLeave
  alt finished = false かつ request あり（読み取りに戻る・ヘッダーや端末の戻る）
    L->>SS: setLink({ ...request, idValue: idValue.trim() || undefined }, items)
  else finished = true（登録・キャンセル）または request なし
    L->>SS: setLink(null, [])
  end
  L-->>R: true
```

**例外・分岐**
- 登録・キャンセルで `go(-2)` したとき、途中の読み取り画面は表示されない（読み取り画面の離脱処理も走らない）。
