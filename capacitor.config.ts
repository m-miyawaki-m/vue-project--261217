/**
 * Capacitor 8 の設定（方針書 1 章・12.8）。
 *
 * `npm run build` の出力（`dist/`）を Android アプリに取り込む。
 * appId はストア公開時のパッケージ名になるので、決まったら変える（変えたら android/ も作り直すか、
 * `android/app/build.gradle` の `applicationId`・`namespace` と Java のパッケージを合わせて直す）。
 *
 * @packageDocumentation
 */
import type { CapacitorConfig } from '@capacitor/cli'

/** Capacitor の設定。appId=パッケージ名（仮）、appName=端末に出るアプリ名、webDir=Vite のビルド出力 */
const config: CapacitorConfig = {
  appId: 'jp.example.gyomuapp',
  appName: '業務アプリ',
  webDir: 'dist',
}

export default config
