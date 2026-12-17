# libs（メーカー SDK の置き場所）

外部機器のメーカー SDK（`.aar` / `.jar`）をここに置く。`app/build.gradle` の
`implementation fileTree(include: ['*.jar', '*.aar'], dir: 'libs')` で自動的に読み込まれる。
置いたら `externalreader/ に XxxReaderAdapter.java を作り、ExternalReaderPlugin.load() で差し替える（方針書 12.8）。

- 今は空（SDK 未配置）。空のままでもビルドは通る。
- `android/.gitignore` は `*.aar` を除外しているが、このフォルダの `.aar` だけはコミットできるようにしてある。
  SDK の利用規約で再配布・リポジトリ登録が禁止されている場合はコミットせず、各自の手元に置く。
