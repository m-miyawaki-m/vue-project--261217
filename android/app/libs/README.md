# libs（メーカー SDK の置き場所）

メーカー SDK（カメラ用・付属機器用の `.aar` / `.jar`）をここに置く。`app/build.gradle` の
`implementation fileTree(include: ['*.jar', '*.aar'], dir: 'libs')` で自動的に読み込まれる。
置いたら `externalreader/camera/`（カメラ）か `externalreader/device/`（付属機器）のアダプターの `TODO(SDK)` を SDK の呼び出しに、マッパーを SDK の型からの変換に書き換える（方針書 12.8）。

- 今は空（SDK 未配置）。空のままでもビルドは通る。
- `android/.gitignore` は `*.aar` を除外しているが、このフォルダの `.aar` だけはコミットできるようにしてある。
  SDK の利用規約で再配布・リポジトリ登録が禁止されている場合はコミットせず、各自の手元に置く。
