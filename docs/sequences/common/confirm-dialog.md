# 共通: 確認ダイアログ（useConfirm）

**概要**: `useConfirm()` が返す関数を `await` すると、`AppNotifier` にダイアログが出て、押したボタンで true / false が返る。

**前提**: `App.vue` に `AppNotifier` が置かれている。ダイアログは同時に 1 つ。

**関係する関数**
- `useConfirm()`（`src/shared/notify/useConfirm.ts`）
- `useNotifyStore` の `confirm` / `openDialog` / `closeDialog`（`src/shared/notify/notifyStore.ts`）
- `useAppNotifier().onOk` / `onCancel`（`src/components/ui/AppNotifier.ts`）、`BaseConfirmDialog.vue`

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant L as 画面ロジック
  participant NS as 通知<br>notifyStore
  participant AN as AppNotifier<br>BaseConfirmDialog

  L->>NS: confirm(message, { kind, okText })
  opt すでにダイアログが開いている
    NS->>NS: 前のダイアログを resolve(false)（キャンセル扱い）
  end
  NS->>NS: dialog = { ...options, resolve }
  NS-->>AN: dialog が null でなくなる → ダイアログを表示
  alt OK を押す
    U->>AN: OK
    AN->>NS: closeDialog(true)
    NS-->>L: true
  else キャンセルを押す
    U->>AN: キャンセル
    AN->>NS: closeDialog(false)
    NS-->>L: false
  end
```

**例外・分岐**
- 外側をタップしても閉じない（`persistent`）。
- `alert()` は同じ仕組みでキャンセルボタンなし（通信の重いエラーなど）。
