# Testing Rules

- Vitest はまだ導入していない（画面の実装がそろった後に導入する）。それまでは `npm run build`（vue-tsc + vite build）を必ず通し、画面は `npm run dev` で動かして確認する
- 導入後:
  - Write tests for new features（画面 .ts の useXxx()・業務 API の変換・shared の共通処理を優先）
  - Place test files next to source: `*.test.ts`
  - Test names describe "when X, should Y"
  - Only mock external dependencies (API, DB). Never mock internal logic
  - Coverage target: 80%+
