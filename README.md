# vue-project--261217

Vite + Vue 3 + Vuetify 3 で作る Android アプリ風の業務アプリ。

設計方針: [docs/architecture.md](docs/architecture.md)

新しい画面の作り方: [docs/guides/new-screen.md](docs/guides/new-screen.md)

## 動かし方

Node.js 22 以上。

```bash
npm install
npm run dev         # 開発サーバー（http://localhost:5173/）
npm run type-check  # 型チェック（vue-tsc）
npm run build       # 型チェック＋本番ビルド
```

ブラウザの開発者ツールでスマホ表示（iPhone 14 / Pixel 7 相当）にして確認する。PC 幅で開いても 430px に固定して中央表示される。
