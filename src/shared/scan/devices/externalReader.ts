/**
 * 自作 Capacitor プラグイン ExternalReader の TS 側の定義（方針書 12.8）。
 *
 * Android 側の実装は `android/app/src/main/java/jp/example/gyomuapp/externalreader/ExternalReaderPlugin.java`。
 * メソッド名・引数・戻り値の形はそちらと合わせる。このファイルを直接呼ぶのは `externalDevice.ts` だけにする。
 *
 * @packageDocumentation
 */
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'

/** 外部機器での読み取りの種類（ScanMode と同じ値。SDK の種類名への変換は Android 側で行う） */
export type ExternalReadType = 'barcode' | 'qr' | 'ocr' | 'rfid'

/**
 * 外部機器で読み取った 1 件（Android 側の `toResult()` が作る形）。
 *
 * `externalDevice.ts` がこれを `ScanItem` に変換する。
 */
export interface ExternalReadResult {
  /** どの種類で読んだか */
  type: ExternalReadType
  /** 読み取った文字列（RFID は EPC） */
  value: string
  /** SDK が返すバーコード種類名（EAN-13 など）。分からなければ省略 */
  symbology?: string
}

/**
 * ExternalReader プラグインのメソッド（Android 側の `@PluginMethod` と 1 対 1）。
 *
 * SDK が組み込まれていない間は、`isAvailable()` が `{ available: false }` を返す。
 */
export interface ExternalReaderPlugin {
  /**
   * 外部機器が使えるか（SDK が組み込まれ、機器が繋がっているか）。
   *
   * @returns `available` が true なら使える
   */
  isAvailable(): Promise<{ available: boolean }>
  /** SDK の初期化と機器への接続（読み取り画面を開いたとき） */
  open(): Promise<void>
  /** 機器の切断と SDK の解放（読み取り画面を離れるとき） */
  close(): Promise<void>
  /**
   * 1 回読み取る（バーコード／QR／OCR）。
   *
   * @param options - `type`=読み取りの種類、`timeoutMs`=待つ最大時間（ミリ秒。省略時は SDK の既定）
   * @returns `result` に読み取った 1 件。読めない・中止は null
   */
  scan(options: { type: ExternalReadType; timeoutMs?: number }): Promise<{ result: ExternalReadResult | null }>
  /**
   * RFID の連続読み取り（インベントリ）を始める。読むたびに `read` イベントが届く。
   *
   * @param options - `power`=出力（high / middle / low。省略時は SDK の既定）
   */
  startInventory(options: { power?: 'high' | 'middle' | 'low' }): Promise<void>
  /** RFID の連続読み取りを止める */
  stopInventory(): Promise<void>
  /**
   * 読み取り結果の通知を受ける（RFID の連続読み取りと、機器のトリガーキーで読んだ値）。
   *
   * @param event - イベント名（`read` のみ）
   * @param listener - 1 件読むたびに呼ばれる
   * @returns 購読の解除に使うハンドル
   */
  addListener(event: 'read', listener: (result: ExternalReadResult) => void): Promise<PluginListenerHandle>
}

/**
 * ExternalReader プラグイン。
 *
 * Android では `MainActivity` で登録したネイティブ実装を呼ぶ。ブラウザでは `externalReaderWeb.ts`（常に「使えない」）を使う。
 */
export const ExternalReader = registerPlugin<ExternalReaderPlugin>('ExternalReader', {
  web: () => import('./externalReaderWeb').then((m) => new m.ExternalReaderWeb()),
})
