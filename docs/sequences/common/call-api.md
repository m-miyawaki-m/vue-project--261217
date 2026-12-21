# 共通: 通信（callApi）と通信エラーの通知

**概要**: 業務API は通信メソッドを `callApi()` で包んで呼ぶ。`callApi` は通信中の数を数え（`useApiStatus().busy`。ヘッダーの進捗バーに出すときはページが `<MainHeader :loading="…" />` に渡す）、失敗したら利用者に知らせて `{ ok: false }` を返す。例外は投げない。

**前提**: 画面ロジックは業務API だけを呼ぶ（画面から `callApi`・通信メソッドを直接呼ばない。方針書 13 章）。

**関係する関数**
- `callApi()`（`src/shared/api/callApi.ts`）
- `useApiStatus` の `begin` / `end` / `notifyError` / `busy`（`src/shared/api/useApiStatus.ts`）
- `ApiError.from` / `isSevere`、`toUserMessage()`（`src/shared/api/ApiError.ts`）

```mermaid
sequenceDiagram
  participant A as 業務API<br>api.ts
  participant C as callApi
  participant St as useApiStatus
  participant M as 通信メソッド<br>api/client
  participant N as 通知<br>notifyStore
  participant PL as ページ<br>MainHeader :loading

  A->>C: callApi(() => 通信メソッド(...), options)
  C->>St: begin()（running + 1）
  St-->>PL: busy = true（ページが loading に渡せば進捗バー）
  C->>M: request()
  alt 成功
    M-->>C: { data, status: 200 }
    C-->>A: { ok: true, data }
  else 失敗（例外）
    M-->>C: throw（ApiError など）
    C->>C: ApiError.from(e)
    opt options.notify !== false
      C->>St: notifyError(error)
      alt error.isSevere（0・401・403・5xx）
        St->>N: alert({ title: 'エラー', message })（ダイアログ）
      else 軽いエラー（400・404・409 など）
        St->>N: error(message)（スナックバー）
      end
    end
    C-->>A: { ok: false, error }
  end
  C->>St: end()（running - 1）
  St-->>PL: running = 0 なら busy = false
```

**例外・分岐**
- 文言は `toUserMessage()` がステータスから作る（例: 404 →「対象のデータが見つかりません。」）。
- 画面側は `if (!result.ok) return` だけにする（通知は済んでいるので二重に出さない）。
- `notify: false` で呼ぶのは、画面で独自に表示したいとき（例: [紐づけの ID 確認](../link/verify.md)）。
