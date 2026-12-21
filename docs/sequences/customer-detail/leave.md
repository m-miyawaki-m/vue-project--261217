# 顧客詳細: 画面を離れる（離脱確認）

**概要**: 画面を離れる遷移（ヘッダーの「戻る」・端末の戻る・フッターの nav）では、編集中で変更があるときだけ「変更を破棄しますか？」を確認する。

**前提**: 詳細画面を表示中。

**関係する関数**
- `useLeaveGuard(isDirty)`（`src/shared/navigation/useLeaveGuard.ts`。`onBeforeRouteLeave` を登録）
- `useConfirm()`（[共通: 確認ダイアログ](../common/confirm-dialog.md)）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant R as ルーター
  participant G as 離脱ガード<br>useLeaveGuard
  participant N as 通知<br>確認ダイアログ
  participant FR as featureReset<br>beforeEach

  U->>R: 戻る（ヘッダー・端末）／フッターの nav
  R->>G: onBeforeRouteLeave
  alt isDirty = false（表示モード、または変更なし）
    G-->>R: true（そのまま離れる）
  else 変更あり
    G->>N: confirm('変更を破棄しますか？', { kind: 'danger', okText: '破棄' })
    alt 「破棄」
      N-->>G: true
      G-->>R: true（編集中の値は捨てる）
    else 「キャンセル」
      N-->>G: false
      G-->>R: false（遷移を取り消し、編集を続ける）
    end
  end
  opt 遷移が続く場合
    R->>FR: beforeEach（業務をまたげばストアを reset）
    R-->>U: 移動先の画面
  end
```

**例外・分岐**
- 編集中の値は画面の `ref` だけにあるので、離れれば消える（ストアには残らない）。
- vue-router では `onBeforeRouteLeave` が全体の `beforeEach` より先に呼ばれる。
