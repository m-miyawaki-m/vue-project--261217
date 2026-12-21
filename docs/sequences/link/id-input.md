# 紐づけ: ID 欄を書き換える

**概要**: ID を書き換えたら、前の確認結果とエラーを消す（確認からやり直し。登録も押せなくなる）。

**前提**: handler がある。

**関係する関数**
- `useLinkPage()` の `watch(idValue)`（`src/features/link/composables/useLinkPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>link/pages
  participant L as 画面ロジック<br>useLinkPage()

  U->>V: ID 欄に入力（v-model）
  V->>L: idValue が変わる
  L->>L: watch(idValue) → verifiedName = ''、idError = ''
  L-->>V: canSave = false
  V-->>U: 「確認済み」とエラー表示が消え、登録が無効に
```

**例外・分岐**
- 確認中に書き換えた場合、届いた確認結果は [verify.md](verify.md) で捨てられる。
