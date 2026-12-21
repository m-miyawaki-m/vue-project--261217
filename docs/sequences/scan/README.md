# 読み取り画面のイベント（全業務共通）

画面: `src/features/scan/pages/index.vue` ／ ロジック: `composables/useScanPage.ts` の `useScanPage()`、`composables/useScanDevice.ts`、`src/shared/scan/scanItems.ts` ／ ルート: `scan`（`/scan?modes=…`、`meta.common`）

呼び出し元がクエリ（`modes`・`initialMode`・`multiple`・`target`・`title`・`linkKind`/`linkId`・`rfidPower`）で動きを切り替える（方針書 12 章）。

フッター: キャンセル／読み取り（RFID は読み取り⇔停止・主操作）／確定（`link` 指定時は「紐づけへ」）／その他（RFID で出力の初期値が渡されたときだけ）

| イベント | ファイル |
| --- | --- |
| 初期表示（パラメータの解釈・デバイスを開く） | [open.md](open.md) |
| モードの切り替え | [mode-change.md](mode-change.md) |
| 「読み取り」（バーコード／QR／文字） | [scan-once.md](scan-once.md) |
| 「読み取り」／「停止」（RFID） | [rfid-toggle.md](rfid-toggle.md) |
| 機器のトリガーキー（外部機器） | [trigger-key.md](trigger-key.md) |
| 「その他」→ RFID の出力 | [rfid-power.md](rfid-power.md) |
| 結果の行を押す（OCR の手直し） | [ocr-edit.md](ocr-edit.md) |
| 結果の行の削除 | [remove.md](remove.md) |
| 「確定」（呼び出し元へ結果を返す） | [confirm.md](confirm.md) |
| 「紐づけへ」 | [to-link.md](to-link.md) |
| 「キャンセル」 | [cancel.md](cancel.md) |
| 画面を離れる（RFID の停止・デバイスを閉じる） | [leave.md](leave.md) |
| ヘッダーの「戻る」 | [../common/header-back.md](../common/header-back.md)（離脱時の処理は leave.md） |
