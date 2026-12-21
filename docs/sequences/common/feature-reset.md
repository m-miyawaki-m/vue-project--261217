# 共通: 別の業務へ移るときのストアの reset

**概要**: ルートの `meta.feature` が変わる移動のとき、前の業務のストアを `reset()` する。読み取り・紐づけ（`meta.common`）への行き来は業務を離れたと見なさない。

**前提**: 業務の `index.ts` で `registerFeatureReset(業務名, reset)` 済み（[アプリの起動](app-launch.md)）。

**関係する関数**
- `installFeatureReset()` の `beforeEach`、`resetFeature()`（`src/router/featureReset.ts`）
- 業務のストアの `reset`（今は登録している業務がない。顧客は PoC でストアを持たないため。データ層を分けたら業務の `index.ts` で登録する）

```mermaid
sequenceDiagram
  participant R as ルーター
  participant FR as featureReset<br>beforeEach
  participant S as 前の業務のストア

  R->>FR: beforeEach(to, from)
  alt to.meta.common または from.meta.common（読み取り・紐づけ）
    FR-->>R: 何もしない
  else from.meta.feature があり、to.meta.feature と違う
    FR->>S: resetFeature(from.meta.feature) → reset()
    Note over S: 検索条件・結果・詳細・選択肢を初期値へ
  else 同じ業務の中・業務外どうし
    FR-->>R: 何もしない
  end
  FR-->>R: 遷移を続ける
```

**例外・分岐**
- 業務 → 読み取り → 紐づけ → 業務と戻っても reset されない（検索条件が残る）。
