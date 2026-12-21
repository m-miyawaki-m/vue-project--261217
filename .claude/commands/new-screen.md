新しい画面を、このプロジェクトの手引きどおりに作る。

作りたい画面: $ARGUMENTS

手順:
1. `docs/guides/new-screen.md`（手引き）を最後まで読み、必要な章を `docs/architecture.md`（方針書。こちらが正）で確かめる。似た既存画面（`src/features/customer/` の検索・一覧・詳細、`src/features/home` など）も読む
2. ケースを判定する（手引き 0 章）: A. 新しい業務を追加 / B. 既存の業務に画面を足す / C. 業務に属さない共通画面
3. 作る・変えるファイルの一覧と、画面ごとの項目・フッター操作・遷移先（ルート name・URL・`meta.parent`）を短く書き出す。依頼に書かれていない細部は、方針書と顧客業務に合わせて決め、「決めたこと」として控える
4. **今は PoC 段階なので、手引き 0.1 の形（`features/customer/` をコピーし、見本データ・ページごとのモデル型・子部品への v-model）で作る**。データ層を分けた後は、手引き 2.1 の順（型 → 通信用メソッド → 業務 API → ストア → ルート・登録 → 画面）で、手引き 4 章の雛形をコピーして名前と項目を置き換えながら実装する。手引き 5 章のパターン（フッター、アコーディオン、編集モード、読み取り、紐づけ、通知・確認）を使う
5. すべての宣言・props に日本語の TSDoc を書く（手引き 6 章、`.claude/rules/documentation.md`）
6. `npm run build` と `npm run docs:check`（持ち出しチェック `check:portable` を含む）を通す。失敗したら直して、失敗したものだけを再実行する
7. `npm run dev` で画面を開き、手引き 7 章「画面操作」のチェックを実際に行う（初回は vite の依存最適化でリロードが入るので 2 回目から信用する）
8. 報告: 作ったファイル、確認したこと（コマンドの結果・操作した流れ）、決めたこと、残っていること

守ること:
- ページは `features/<業務>/pages/<画面>/index.vue`。テンプレートと呼び出しだけで、ロジックは `features/<業務>/composables/useXxxPage.ts` の `useXxxPage()` に書く
- ページは `MainLayout` でラップし、`#header` に `MainHeader`、`#footer` に FooterHome / FooterNav / FooterAction / FooterSheet を並べる。操作部品は `components/ui/` の `Base〜`、業務の部品は `features/<業務>/components/` に作り、値は `v-model` で受け取る
- PoC のページ一式（pages・components・composables・types・sampleData・routes）は vue・vue-router・vuetify・`@/layouts/`・`@/components/ui/` だけを import する（方針書 2.1）
- データ層を分けた後: 通信は `features/<業務>/api.ts` 経由。ストアは値の置き場所だけで、新しい state は `reset()` にも足す
- `features/A` から `features/B` を import しない。共通部品を足したら報告に明記する
