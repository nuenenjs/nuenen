# Research Handoff

Phase: research
Status: complete
Intent: `.project/CHARTER.md`

## Dispatch

- `domain` — dispatched → `.project/research/evidence-domain.md` — which upstream ESLint and typescript-eslint rules the lint package reuses at the installed versions
- `stack` — dispatched → `.project/research/evidence-stack.md` — the packages, versions and pins the first slice and the lint package install, and the test stack on Windows ARM64
- `pitfalls` — dispatched → `.project/research/evidence-pitfalls.md` — whether the solver the first slice relies on runs on this platform, and at what cost
- `similar` — skipped → none — no charter question asks for comparable products; the prior-art survey of 2026-11-21 and the design spec already cover them
- `review-panel` — dispatched → `.project/research/evidence-review-panel.md` — how the charter's DeepSeek panel runs through Command Code inside GSD Path's dispatch

## Question assignments

- `` [RESEARCH] How to pin lz-node-test's and stryker-playwright-runner's StrykerJS packages: both repositories mark them private at 0.0.0, unpublished (measured 2026-11-23, `npm view` 404), so pinning means a git commit, a packed tarball or a file reference. `` → `stack`
- `` [RESEARCH] Whether `z3-solver` runs under Node.js 26 on Windows ARM64, and its start-up cost per check. `` → `pitfalls`
- `` [RESEARCH] Vitest 5 Browser Mode with Playwright's Chromium on Windows ARM64, and StrykerJS's Vitest runner with Browser Mode. `` → `stack`
- `` [RESEARCH] `@typescript-eslint/rule-tester` against ESLint 10 and TypeScript 6 pre-release versions. `` → `stack`
- `` [RESEARCH] Which upstream rule names still exist at the versions installed when the lint package is built. `` → `domain`
- `` [RESEARCH] Which packages to install for the first slice (`z3-solver`, fast-check, typescript-estree, Vitest 5 and its Browser Mode provider): none is installed at 538bb66 (`research/evidence-codebase.md`). `` → `stack`
- `` [RESEARCH] How the `deepseek` panel runs through `cmdc -p -m deepseek/deepseek-v4.1-flash` as GSD Path's child command, with the Command Code oracle port loaded, for plan and wave panels. Measured 2026-11-23: `cmdc -p` reads the prompt from stdin, honours `-m`, prints only the reply and exits 0. `` → `review-panel`
