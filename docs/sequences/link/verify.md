# 紐づけ: 「確認」（ID の確認）

**概要**: 入力した ID が存在するかを業務の `verify` で問い合わせ、見つかれば表示名を「確認済み」で出す。見つからなければ ID 欄にエラーを出す。確認中に ID が書き換えられたら結果を捨てる。

**前提**: handler がある。「確認」ボタン、ID 欄で Enter、初期表示の自動確認、[ID の読み取り](read-id.md) から呼ばれる。

**関係する関数**
- `useLinkPage().onVerify`（`src/features/link/composables/useLinkPage.ts`）
- 顧客の `verify` = `verifyCustomerId()`（`src/features/customer/link.ts`。PoC なので通信せず、見本データ `customers` から探す。ない ID は 404 の ApiError）
- `toUserMessage()`（`src/shared/api/ApiError.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>link/pages
  participant L as 画面ロジック<br>useLinkPage()
  participant A as 顧客の verify<br>verifyCustomerId

  U->>V: 「確認」（または ID 欄で Enter）
  V->>L: onVerify()
  L->>L: id = idValue.trim()、verifiedName = ''、idError = ''
  alt id が空
    L-->>V: idError = '顧客IDを入力してください'
  else
    L->>L: verifying = true（確認ボタンがローディング）
    L->>A: handler.verify(id)
    A->>A: customers.find(id)（見本データ）
    alt 見つかった
      A-->>L: { ok: true, data: 氏名 }
    else 見つからない
      A-->>L: { ok: false, error: ApiError(404) }
    end
    L->>L: verifying = false
    alt 確認中に ID が書き換えられた
      L-->>L: 結果を捨てる
    else 成功
      L-->>V: verifiedName = 氏名 →「山田 太郎（確認済み）」、登録が押せる（値が 1 件以上のとき）
    else 404
      L-->>V: idError = '顧客IDが見つかりません'
    else その他のエラー
      L-->>V: idError = toUserMessage(error)
    end
  end
  V-->>U: 結果を表示
```

**例外・分岐**
- エラーはスナックバーやダイアログではなく ID 欄のエラーとして出す（データ層を分けて通信にしたら `callApi(…, { notify: false })` で同じ扱いにする）。
