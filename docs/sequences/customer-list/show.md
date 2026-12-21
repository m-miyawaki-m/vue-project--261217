# 顧客一覧: 初期表示

**概要**: 検索結果はストアに入っているので、一覧では通信しない。未検索（再読み込み・URL 直開き）なら検索を促す。

**前提**: [検索](../customer-search/search.md) の成功、または詳細からの戻り。

**関係する関数**
- `useCustomerListPage()`（`src/features/customer/composables/useCustomerListPage.ts`）
- `customerListFields`（`src/features/customer/listFields.ts`）
- `CardList.vue` ／ `useCardList()`（`src/components/ui/CardList.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant R as ルーター
  participant V as 画面<br>customer/pages/list
  participant L as 画面ロジック<br>useCustomerListPage()
  participant S as ストア<br>useCustomerStore
  participant CL as CardList

  R->>V: CustomerListPage を表示
  V->>L: useCustomerListPage()
  L->>S: storeToRefs → listItems（rows）・searched
  L-->>V: { rows, searched, fields, footerItems, onSelect }
  alt searched = false（未検索）
    V-->>U: 「検索画面で条件を指定して検索してください」
  else 検索済み
    V->>CL: items=rows、fields、item-key='id'
    alt 0 件
      CL-->>U: 件数 0 ＋「該当するデータがありません」
    else 1 件以上
      CL-->>U: 件数＋カード（見出し=氏名、小見出し=カナ、本文=ID・地域・電話・最終来店日）
    end
  end
```

**例外・分岐**
- 詳細から戻っても再検索しない（ストアの結果をそのまま出す）。
