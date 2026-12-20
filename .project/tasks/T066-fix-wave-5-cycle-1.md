---
id: T066
title: Fix wave 5 cycle 1 review findings in T014
wave: 23
deps: [T014, T045]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/loops.test.ts
---

# T066 — Fix wave 5 cycle 1 review findings in T014

## Context

Repair task created from the wave 5 cycle 1 review of T014.
The failed criteria and every reviewer observation are recorded verbatim under Review findings.
The source task contracts are unchanged; read them and .project/intent/INTENT.md before editing.

## Approach

- Fix only what the Review findings name, inside the listed files; do not change the source
  tasks' acceptance criteria or interface contracts.
- Re-run the source tasks' Verify commands after the fix and record the result in the Log.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.

## Verify

```bash
set -e
(
ls packages/check/src/loops.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
)
```

Heavy: no

## Review findings

### t014_interface_contract
Criterion: `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec.
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec. — found: at ce734c0 a refuted `'step lowers the variant'` carries `after`, `variantBefore` and `variantAfter` only when the loop body is a single `assign`. `run` (`packages/check/src/run.ts:3-7` at ce734c0, commented "shortcut: runs only an assignment") returns `undefined` for every other statement kind, so `failedStep` (`packages/check/src/loops.ts:47-70`) returns `undefined` and `withLoopValues` (`packages/check/src/index.ts:135-138`) spreads nothing. A body that does reach a state, such as `compose(i := i + 1, i := i - 2)` or an alternative, is refuted with `counterexample` alone, and `loops.test.ts:165` at ce734c0 pins that shape (no `variantBefore` either) for a specification-statement body. The task's own Approach repeats the contract's requirement. fix: already carried by the landed repairs T044 (0ce619a, original f78c11c: `run` covers `skip`, `assertion`, `compose`, `alternative`, `local` and nested `repetition`, returning every after-state) and T045 (2d66d93, original b692463: a nested loop follows every open guard). At review base 9ef0500 the tests `come from running a body that is a sequence of two assignments in order` (`packages/check/src/loops.test.ts:208`) and `come from every guard of a loop nested in the body, when its first guard leads to a state that lowers the variant` (`:391`) strictly expect `after: { i: -1n, n: 1n }`, `variantBefore: 1n`, `variantAfter: 2n`, and passed in node and chromium in check run 50550002029, whose packages equal the review base's (measured). Supply `review_findings.py repair-evidence` receipts for T044 and T045 and re-review against them; no new product fix is needed for the reachable-state case. See the warning below on the no-state shape.

## Log

- 2026-12-20 — created by dispatch_driver.py fix-tasks from wave 5 cycle 1
