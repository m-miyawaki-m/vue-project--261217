/**
 * 自作 Capacitor プラグイン ExternalReader の TS 側の定義（方針書 12.8）。
 *
 * メーカー SDK（カメラ用・付属機器用の 2 つ）を 1 つのプラグインで呼び、どちらを使うかは引数 `source` で選ぶ。
 * Android 側の実装は `android/app/src/main/java/jp/example/gyomuapp/externalreader/ExternalReaderPlugin.java`。
 * メソッド名・引数・戻り値の形はそちらと合わせる。このファイルを直接呼ぶのは `sdkReaderDevice.ts` だけにする。
 *
 * @packageDocumentation
 */
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'

/** どちらのメーカー SDK か。camera=カメラの SDK / device=付属機器の SDK（Android 側の camera/・device/ パッケージ） */
export type ReaderSource = 'camera' | 'device'

/** 外部機器での読み取りの種類（ScanMode と同じ値。SDK の種類名への変換は Android 側で行う） */
export type ExternalReadType = 'barcode' | 'qr' | 'ocr' | 'rfid'

/**
 * 外部機器で読み取った 1 件（Android 側の `toResult()` が作る形）。
 *
 * `sdkReaderDevice.ts` がこれを `ScanItem` に変換する。
 */
export interface ExternalReadResult {
  /** どちらの SDK で読んだか */
  source: ReaderSource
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
   * SDK が使えるか（SDK が組み込まれ、機器が繋がっているか）。
   *
   * @param options - `source`=どちらの SDK か
   * @returns `available` が true なら使える
   */
  isAvailable(options: { source: ReaderSource }): Promise<{ available: boolean }>
  /**
   * SDK の初期化と機器への接続（読み取り画面を開いたとき）。
   *
   * @param options - `source`=どちらの SDK か
   */
  open(options: { source: ReaderSource }): Promise<void>
  /**
   * 機器の切断と SDK の解放（読み取り画面を離れるとき）。
   *
   * @param options - `source`=どちらの SDK か
   */
  close(options: { source: ReaderSource }): Promise<void>
  /**
   * 1 回読み取る（バーコード／QR／OCR）。
   *
   * @param options - `source`=どちらの SDK か、`type`=読み取りの種類、`timeoutMs`=待つ最大時間（ミリ秒。省略時は SDK の既定）
   * @returns `result` に読み取った 1 件。読めない・中止は null
   */
  scan(options: {
    source: ReaderSource
    type: ExternalReadType
    timeoutMs?: number
  }): Promise<{ result: ExternalReadResult | null }>
  /**
   * RFID の連続読み取り（インベントリ）を始める。読むたびに `read` イベントが届く。
   *
   * @param options - `source`=どちらの SDK か、`power`=出力（high / middle / low。省略時は SDK の既定）
   */
  startInventory(options: { source: ReaderSource; power?: 'high' | 'middle' | 'low' }): Promise<void>
  /**
   * RFID の連続読み取りを止める。
   *
   * @param options - `source`=どちらの SDK か
   */
  stopInventory(options: { source: ReaderSource }): Promise<void>
  /**
   * 読み取り結果の通知を受ける（RFID の連続読み取りと、機器のトリガーキーで読んだ値。両方の SDK の分が届く）。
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
