# Constraints: Arca

## Floor

- No comments in source code (`//`, `/* */`, `<!-- -->`)
- No emojis or emoticons in UI or codebase
- No global JavaScript variables (`window.*`) or prop drilling
- No native `<select />` elements (use custom accessible `Combobox`)
- No `@ts-ignore` or `eslint-disable` suppressions
- No skipped or deleted tests without explicit reason

## Enforced Quality Gates

| Dimension    | Rule                                                     | Checked by               |
| ------------ | -------------------------------------------------------- | ------------------------ |
| Types        | Zero Svelte/TypeScript errors                            | `rtk pnpm check`         |
| Lint         | Zero Oxlint errors                                       | `rtk pnpm oxlint`        |
| Format       | Matches Oxfmt and `.editorconfig`                        | `rtk pnpm oxfmt --check` |
| Tests & A11y | All Vitest + Testing Library + axe-core tests pass       | `rtk vitest run`         |
| Build        | Production bundle + PWA builds cleanly with `base: './'` | `rtk pnpm build`         |
