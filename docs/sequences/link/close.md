# 紐づけ: 「閉じる」（紐づけの情報がないとき）

**概要**: `linkRequest` がない・業務の handler が登録されていないときは、エラー表示と「閉じる」だけを出す。「閉じる」で 2 つ戻る。

**前提**: URL を直接開いた、再読み込みでストアが消えた、など。

**関係する関数**
- `useLinkPage().onClose`（handler なしのときの「閉じる」。`router.go(BACK_TO_CALLER)`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant PF as フッター
  participant L as 画面ロジック<br>useLinkPage()
  participant SS as ストア<br>useScanStore
  participant R as ルーター

  U->>PF: 「閉じる」を押す
  PF->>L: onClose()
  L->>R: router.go(-2)
  R->>L: onBeforeRouteLeave（request なし）
  L->>SS: setLink(null, [])
  R-->>U: 2 つ前の画面
```

**例外・分岐**
- 履歴が 2 つない場合は戻れないことがある（ブラウザの挙動による）。ヘッダーの「戻る」なら `meta.parent` がないため Home へ進む（[共通: 戻る](../common/header-back.md)）。
