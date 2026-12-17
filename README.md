# vue-project--261217

Vite + Vue 3 + Vuetify 3 で作る Android アプリ風の業務アプリ。

設計方針: [docs/architecture.md](docs/architecture.md)

新しい画面の作り方: [docs/guides/new-screen.md](docs/guides/new-screen.md)

## 動かし方

Node.js 22 系・npm 10 系（`.nvmrc` と `package.json` の `engines` で固定。合わない環境では `npm ci` / `npm install` がエラーで止まる）。

```bash
nvm install && nvm use   # .nvmrc の Node 22 に合わせる（初回は nvm install）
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
