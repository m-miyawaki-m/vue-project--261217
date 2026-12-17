/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * 読み取りデバイスの切り替え（方針書 12.8）。Android アプリでは既定で実機、`mock` で仮実装。
   * ブラウザでは既定で仮実装、`real` で実機の選び方を試す。
   */
  readonly VITE_SCAN_DEVICE?: 'real' | 'mock'
}
