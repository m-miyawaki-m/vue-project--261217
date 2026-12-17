# Git Workflow

- Commit messages: Conventional Commits format
  - feat: new feature
  - fix: bug fix
  - refactor: refactoring
  - test: test additions/changes
  - docs: documentation
  - chore: build/config changes
- Branch names: `feature/xxx`, `fix/xxx`, `refactor/xxx`
- Keep PRs small (1 PR = 1 feature or 1 fix)
- No direct push to main branch

## Merge rule（このプロジェクトでの変更点）

- **PR のマージに人の承認・レビューは不要。** 次を満たせば、PR を作った Claude が自分でマージしてよい:
  1. `npm run build`（型チェック込み）と `npm run docs:check`（TSDoc の抜けチェック）が通っている
  2. 自分で差分をレビューし（`/review`）、docs/architecture.md の方針に反していない
  3. main と競合していない（競合したら main を取り込んで解消し、再度 1・2 を確認する）
- マージ方法は通常のマージコミット（squash しない）
- **マージ後は作業ブランチを削除する**（ユーザー指示 2026-12-17）。リポジトリ設定の「Automatically delete head branches」で自動削除する。消えていなければ GitHub の PR 画面の「Delete branch」で消す。同じブランチ名で続きの作業をするときは、最新の main から作り直す
- デフォルトブランチは `main`
- 判断に迷う設計上の点は方針書に沿って自分で決め、PR 本文と報告に「決めたこと」として書く
