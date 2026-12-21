# 顧客検索: 「クリア」

**概要**: 検索条件をストアごと初期値に戻し、入力チェックのエラー表示を消す。一覧の結果やアコーディオンの開閉は残す。

**前提**: 検索画面を表示中。

**関係する関数**
- `useCustomerSearchPage().onClear`（`src/features/customer/composables/useCustomerSearchPage.ts`）
- `useCustomerStore().clearSearchInput`、`createCustomerSearchInput()`（`src/features/customer/types.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/search
  participant L as 画面ロジック<br>useCustomerSearchPage()
  participant S as ストア<br>useCustomerStore

  U->>V: フッター「クリア」
  V->>L: onClear()
  L->>S: clearSearchInput()
  S->>S: searchInput = createCustomerSearchInput()
  S-->>V: 入力欄が空に戻る（v-model）
  L->>V: form.resetValidation()
  V-->>U: エラー表示が消える
```

**例外・分岐**
- 確認ダイアログは出さない。
