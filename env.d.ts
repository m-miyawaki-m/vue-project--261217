/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'real' で実機の読み取りデバイスを使う（Capacitor 化のとき）。既定は仮実装 */
  readonly VITE_SCAN_DEVICE?: 'real' | 'mock'
}
