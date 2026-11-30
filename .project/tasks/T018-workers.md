---
id: T018
title: Check over Workers with exactly the sequential results
wave: 6
deps: [T016]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/workers.test.ts
  - packages/check/vitest.config.ts
  - packages/check/vitest.browser.config.ts
---

# T018 — Check over Workers with exactly the sequential results

## Context

Parallel checking over Workers must give the same results as a sequential run, so that speed never changes a verdict (`tracker/first-slice/spec.md`, Programs as values). Parallel checking is off by default: zero Workers means sequential, and when a caller turns it on each Worker loads its own z3 instance, which reserves 2 GB of address space (`.project/SYNTHESIS.md`, The z3 lifecycle in the smt package). Required test 12 asks that zero Workers run sequentially and that an empty result list is never reported as all proved. The same program value and options give the same results in the same order on every run.

## Approach

- `workers` defaults to 0; results come back in the order `obligations` returns them whatever order the Workers finish in.
- Choose the Worker kind per runtime behind one seam; a test file that needs a runtime the Browser Mode project lacks is named Node.js-only with its reason in `packages/check/vitest.config.ts` and `packages/check/vitest.browser.config.ts`.
- Title the harvested test "required test 12".
- Judgment prohibition N2: must not report an obligation as proved when it was only sampled, bounded, unknown or skipped. The reviewer checks that no code path turns a sampled, bounded, unknown or refused result into proved, and that every proved result carries its premises.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.

## Intent coverage

- SC6
- SC7

## Acceptance criteria

1. (SC6) `packages/check/src/workers.test.ts` shows the same program value and options giving the same results in the same order on repeated runs, and checking with Workers giving exactly the sequential results (E10).
2. (SC7) `packages/check/src/workers.test.ts` holds a test titled "required test 12" showing zero Workers running sequentially and a program with no obligation giving an empty result list that is not reported as all proved, and it passes.
3. `workers` defaults to 0.

## Verify

```bash
ls packages/check/src/workers.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-11-30 — created by planner
