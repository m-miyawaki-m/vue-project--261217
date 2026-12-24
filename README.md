# vue-project--261217

Vite + Vue 3 + Vuetify 4 で作る Android アプリ風の業務アプリ。

設計方針: [docs/architecture.md](docs/architecture.md)

新しい画面の作り方: [docs/guides/new-screen.md](docs/guides/new-screen.md)

RFID の基礎と読み書き・制御の注意点: [docs/guides/rfid.md](docs/guides/rfid.md)

## 動かし方

Node.js 24 系・npm 11 系（`.nvmrc` と `package.json` の `engines` で固定。合わない環境では `npm ci` / `npm install` がエラーで止まる）。

```bash
nvm install && nvm use   # 任意: nvm を使う場合は .nvmrc の Node 24 に合わせる
npm ci                   # package-lock.json の通りに入れる（lock を書き換えない）
npm run dev         # 開発サーバー（http://localhost:5173/）
npm run type-check  # 型チェック（vue-tsc）
npm run build       # 型チェック＋本番ビルド
```

### git pull のあとは `npm ci`

依存を入れ直すときは `npm install` ではなく `npm ci` を使う。`npm install` は npm のバージョンや環境の違いで `package-lock.json` を書き換えることがあり、それが手元の変更として残ると次の `git pull` が止まる。`package-lock.json` はコミット対象のまま（全員・Android ビルドで同じ依存を再現するため）。

```bash
git pull
npm ci
```

- `package-lock.json` に手元の変更が残って pull できないとき: `git checkout -- package-lock.json` で戻してから pull する
- 依存を追加・更新するときだけ `npm install <パッケージ>` を使い、`package.json` と `package-lock.json` を一緒にコミットする

ブラウザの開発者ツールでスマホ表示（iPhone 14 / Pixel 7 相当）にして確認する。PC 幅で開いても 430px に固定して中央表示される。

## Android ビルド（Capacitor 8）

Capacitor 8 に固定（npm の latest は 9 系なので更新するときは `@8` を明示）。公式プラグインは入れていない（カメラ・付属機器はそれぞれのメーカー SDK を自作プラグイン `ExternalReader` で包んで使う。方針書 12.8）。Android のプロジェクトは `android/` の 1 か所だけ。

**必要なもの**

| 項目 | 要件 |
| --- | --- |
| JDK | 21（`java -version` で確認） |
| Android SDK | Platform 36（compileSdk/targetSdk 36）、Build-Tools 35 系（AGP 8.13 の既定）、minSdk 24。Android Studio Otter（2025.2.1）以上を入れれば揃う |
| 環境変数 | `ANDROID_HOME`（または `android/local.properties` に `sdk.dir=...`） |
| Gradle | 不要（`android/gradlew` が 8.14.3 を自動で取得。AGP 8.13.0） |

**WSL（Ubuntu）での手順例**（Android Studio を使わない場合）

```bash
# JDK 21
sudo apt install -y openjdk-21-jdk unzip
# Android SDK（コマンドラインツール）
mkdir -p ~/Android/Sdk/cmdline-tools && cd ~/Android/Sdk/cmdline-tools
# developer.android.com/studio の「コマンドライン ツールのみ」から Linux 版の zip（commandlinetools-linux-<番号>_latest.zip）を取ってくる
unzip commandlinetools-linux-*_latest.zip && mv cmdline-tools latest
echo 'export ANDROID_HOME=$HOME/Android/Sdk' >> ~/.bashrc
echo 'export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH' >> ~/.bashrc
source ~/.bashrc
yes | sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-36" "build-tools;35.0.0"
```

**ビルド**

```bash
npm ci
npm run android:apk      # = npm run build → npx cap sync android → cd android && ./gradlew assembleDebug
# できあがり: android/app/build/outputs/apk/debug/app-debug.apk
adb install -r android/app/build/outputs/apk/debug/app-debug.apk   # 端末に入れる（任意）
```

- Web 側だけ直したときは `npm run android:sync` で `dist/` を Android に取り込む（Android Studio から実行する場合）。
- **メーカー SDK が届くまで**は、Android アプリでもカメラ・付属機器は「使えない」扱いになり、読み取り画面は「読み取り機器が使えません」と出る。仮の読み取りで画面を試すときは `VITE_SCAN_DEVICE=mock npm run android:apk` でビルドする。
- メーカー SDK（`.aar`）は `android/app/libs/` に置く（`android/app/libs/README.md`）。
