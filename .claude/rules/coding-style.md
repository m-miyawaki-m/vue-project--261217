# Coding Style

- Prefer immutability: use const, readonly, Readonly<T>（画面表示用の View 型は readonly）
- Keep files under 300 lines. Split if larger
- Keep functions under 50 lines
- Max 3 levels of nesting. Use early returns to flatten
- Extract magic numbers into named constants
- No any type. Use unknown + type guards
- No console.log in production code（開発時だけの警告は `import.meta.env.DEV` で囲んだ console.warn まで可）
- このプロジェクトの規約（ページと composables の分離、Base〜 部品、ストアの役割など）は docs/architecture.md に従う
