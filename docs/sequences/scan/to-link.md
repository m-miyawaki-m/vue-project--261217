# 読み取り: 「紐づけへ」

**概要**: 呼び出し元が `link`（紐づけのパラメータ）を指定したとき、「確定」の代わりに「紐づけへ」が出る。一覧と紐づけパラメータをストアに置いて紐づけ画面へ進む。

**前提**: 一覧が 1 件以上で、読み取り中でない。今のアプリには `link` を指定して読み取りを開く画面はまだない（顧客の `LinkHandler` は登録済み）。

**関係する関数**
- `useScanPage().onConfirm`（`request.link` ありの分岐）
- `useScanStore().setLink`（`src/shared/scan/scanStore.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useScanPage()
  participant SS as ストア<br>useScanStore
  participant R as ルーター

  U->>PF: 「紐づけへ」を押す
  PF->>L: onConfirm()
  alt store.linkRequest あり（紐づけから戻ってきた。入力済みの ID を引き継ぐ）
    L->>SS: setLink(store.linkRequest, items)
  else 初回
    L->>SS: setLink(request.link, items)
  end
  L->>R: router.push({ name: 'link' })
  R->>L: onBeforeRouteLeave（to = link なので引き継ぎは消さない。leave.md）
  R-->>U: 紐づけ画面（link/open.md）
```

**例外・分岐**
- `push` なので履歴は 呼び出し元 → 読み取り → 紐づけ。紐づけの登録・キャンセルは `router.go(-2)` で呼び出し元へ戻る。
