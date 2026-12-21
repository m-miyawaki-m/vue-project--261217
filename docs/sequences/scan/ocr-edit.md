# 読み取り: 結果の行を押す（OCR の手直し）

**概要**: 文字（OCR）の結果だけ、行を押すと入力欄になり手直しできる。もう一度押す、チェックアイコン、Enter で終える。空にした行は消える。

**前提**: 一覧に OCR の結果がある。読み取り中（`busy`）は何もしない。

**関係する関数**
- `useScanPage().onRowClick` / `onEditDone`（`src/features/scan/composables/useScanPage.ts`）

```mermaid
sequenceDiagram
  actor U as ユーザー
  participant V as 画面<br>scan/pages
  participant L as 画面ロジック<br>useScanPage()

  U->>V: 結果の行を押す
  V->>L: onRowClick(index)
  alt OCR 以外の行・読み取り中
    L-->>V: return
  else OCR の行
    L->>L: editingIndex = index（同じ行ならもう一度押すと null）
    V-->>U: その行が入力欄（BaseTextField、autofocus）に
    U->>V: 文字を直す（item.value を直接書き換え）
    U->>V: チェックアイコン／Enter
    V->>L: onEditDone()
    L->>L: 全行の value を trim、空の行を除く
    L->>L: editingIndex = null
    V-->>U: 一覧に戻る
  end
```

**例外・分岐**
- 行の削除や RFID の開始でも手直しは終わる（`editingIndex = null`）。
