/**
 * 付属機器の読み取りデバイス（方針書 12.8）。
 *
 * @packageDocumentation
 */
import { createSdkReaderDevice } from './sdkReaderDevice'

/**
 * 付属機器（業務用端末の読み取り部・外付けリーダー）。付属機器のメーカー SDK を自作プラグイン ExternalReader（source=device）で呼ぶ。
 *
 * 対応するモードは SDK 次第なので、今はすべてのモードを「対応」としている（機種が決まったら絞る）。
 * SDK 未配置の今は「使えない」を返す（Android 側 `device/DeviceReaderAdapter.java`）。
 */
export const externalDevice = createSdkReaderDevice('external', 'device', () => true)
