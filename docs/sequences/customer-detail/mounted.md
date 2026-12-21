# 顧客詳細: 初期表示

**概要**: 表示モードにしてから、顧客詳細とマスタを並行して取得し、画面用に変換してストアに置く。ストアの詳細が別の顧客のものなら表示しない（前の顧客が一瞬出ないように）。

**前提**: 一覧のカードから来た（`:id` がルートから props で渡る）。

**関係する関数**
- `useCustomerDetailPage(props)` の `load` / `backToView`（`onMounted`）、算出 `view`（`src/features/customer/composables/useCustomerDetailPage.ts`）
- `getCustomerDetail()` → `loadMasters()`・`toDetailView()`（`src/features/customer/api.ts`）
- `getCustomer()`・`getCustomerMasters()`（`src/api/client/customer.ts`）
- `useCustomerStore().setDetail`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>customer/pages/detail
  participant L as 画面ロジック<br>useCustomerDetailPage()
  participant S as ストア<br>useCustomerStore
  participant A as 業務API<br>customer/api.ts
  participant C as callApi
  participant M as 通信メソッド<br>api/client/customer

  V->>L: useCustomerDetailPage({ id })
  L->>L: useLeaveGuard(isDirty) を登録（leave.md）
  L-->>V: view = store.detail の id が props.id と同じときだけ
  V-->>U: 前の顧客なら空のまま（フッターの編集・その他は無効）
  V->>L: onMounted → load(props.id)
  L->>L: backToView()（mode = 'view'、input・original = null）
  L->>A: getCustomerDetail(id)
  par マスタ
    A->>A: loadMasters()（キャッシュがあれば通信なし）
    A->>C: callApi(() => getCustomerMasters())
    C->>M: getCustomerMasters()
    M-->>C: マスタ
    C-->>A: { ok: true }
  and 顧客
    A->>C: callApi(() => getCustomer(id))
    C->>M: getCustomer(id)
    M-->>C: CustomerDto
    C-->>A: { ok: true }
  end
  A->>A: toDetailView(dto, masters)（日付 '-'→'/'、コード→名称、未設定は '-'）
  A-->>L: { ok: true, data: CustomerDetailView }
  L->>S: setDetail(data)
  S-->>V: view が入る → カード・フッターが有効に
  V-->>U: 顧客詳細（表示モード）
```

**例外・分岐**
- 顧客が見つからない（404）: `callApi` がスナックバーで「対象のデータが見つかりません。」を出し、画面は空のまま（[共通: 通信](../common/call-api.md)）。
- マスタか顧客のどちらかが失敗したら `{ ok: false }`（ストアは更新しない）。
