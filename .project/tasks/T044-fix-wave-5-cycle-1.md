---
id: T044
title: Fix wave 5 cycle 1 review findings in T014
wave: 14
deps: [T014]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/loops.test.ts
---

# T044 — Fix wave 5 cycle 1 review findings in T014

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
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec. — found: a refuted `'step lowers the variant'` carries `after`, `variantBefore` and `variantAfter` only when the loop body is a single `assign`. `packages/check/src/run.ts:4-7` returns `undefined` for every other statement kind ("shortcut: runs only an assignment"), `failedStep` (`packages/check/src/loops.ts:46-69`) then returns `undefined`, and `withLoopValues` (`packages/check/src/index.ts`) spreads nothing, so a loop body written as a sequence (`compose(assign(...), assign(...))`), an alternative, a local block, `skip` or an assertion gives a refuted step with `counterexample` alone. The test at `loops.test.ts:165` pins the result without those three fields for a specification-statement body. The task's own Approach repeats the contract ("A refuted `step lowers the variant` carries `counterexample`, `after`, `variantBefore` and `variantAfter`"), and first-slice spec story 13 asks for the before and after states and both variant values on a refuted step with no exception for body shape. The Log's reason, that running other bodies needs the interpreter, does not hold: the dependency table (`tracker/composition/spec.md`, Dependencies; `eslint.config.ts` `pkg:check` row) never lets `check` use `interpreter`, and `check` already runs an assignment itself through `evaluate`. fix: extend `run` in `packages/check/src/run.ts` (no new package dependency) to `skip`, `assertion` (state unchanged when it holds), `compose` (run in order), `local` (declare, run, drop the declared names) and `alternative` (try each true guard and let `failedStep` keep the first branch whose after-state fails to lower the variant), and add `loops.test.ts` cases for a refuted step whose body is a sequence of two assignments and one whose body is an alternative, each expecting `after`, `variantBefore` and `variantAfter`. For a body with no single after-state (`abort`, an undefined assigned value, a nested repetition, a specification statement) the contract as written still cannot be met; the orchestrator should get Lars's ruling on whether those results may leave the three fields out, and record it as an INTENT correction, before the fix task closes.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 5 cycle 1
