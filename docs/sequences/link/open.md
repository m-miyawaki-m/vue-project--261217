# 紐づけ: 初期表示

**概要**: 読み取り画面がストアに置いた紐づけパラメータ（`linkRequest`）と一覧（`linkItems`）を読み、業務の `LinkHandler` を取り出す。ID が最初から入っていれば自動で確認する。

**前提**: [読み取りの「紐づけへ」](../scan/to-link.md) から来た。

**関係する関数**
- `useLinkPage()`（`src/features/link/composables/useLinkPage.ts`）
- `getLinkHandler()`（`src/shared/link/linkHandlers.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant R as ルーター
  participant V as 画面<br>link/pages
  participant L as 画面ロジック<br>useLinkPage()
  participant SS as ストア<br>useScanStore
  participant LH as linkHandlers

  R->>V: LinkPage を表示
  V->>L: useLinkPage()
  L->>SS: linkRequest・linkItems を読む
  alt linkRequest あり
    L->>LH: getLinkHandler(request.kind)
    LH-->>L: handler（例: { idLabel: '顧客ID', verify, save }）
  else なし（URL 直開き・再読み込み）
    L-->>L: handler = undefined
  end
  L->>L: idValue = request.idValue ?? ''、items = [...linkItems]
  alt handler なし
    V-->>U: 「紐づけの情報がありません…」＋フッター「閉じる」だけ（close.md）
  else handler あり
    V-->>U: タイトル「顧客IDに紐づけ」、ID 欄、紐づける値 n 件
    opt idValue が入っている
      L->>L: onVerify()（verify.md）
    end
  end
```

**例外・分岐**
- 業務のストアは reset されない（`meta.common`）。
