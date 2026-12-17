/**
 * 端末カメラの読み取りデバイス（方針書 12.5・12.8）。
 *
 * @packageDocumentation
 */
import { createSdkReaderDevice } from './sdkReaderDevice'

/**
 * 端末カメラ。カメラのメーカー SDK を自作プラグイン ExternalReader（source=camera）で呼ぶ（公式のカメラプラグインは使わない）。
 *
 * バーコード／QR／OCR を読める（RFID は読めない）。SDK 未配置の今は「使えない」を返す（Android 側 `camera/CameraReaderAdapter.java`）。
 */
export const cameraDevice = createSdkReaderDevice('camera', 'camera', (mode) => mode !== 'rfid')
