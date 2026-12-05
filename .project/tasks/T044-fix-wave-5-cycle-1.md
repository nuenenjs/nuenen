---
id: T044
title: Fix wave 5 cycle 1 review findings in T014
wave: 14
deps: [T014]
status: done
agent: build_T044
base: eefe277ef73cc733b3ef726623d3a61a4508ca98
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
- 2026-12-05 — build_T044: `run` (`packages/check/src/run.ts`) now gives every after-state a statement can end in
  (`readonly State[]`): `skip`, a true `assertion`, `compose`, `alternative` (every true branch; none when a guard is
  undefined), `local` (declare, run, drop the declared names and restore any outer value they shadowed) and a nested
  `repetition` (one run taking the first open guard, bounded at 1000 steps; passing the bound gives no after-state).
  `abort`, `specification`, a false assertion and an undefined value give none. `failedStep` (`loops.ts`) keeps the
  first after-state whose variant is not lowered, and otherwise returns `variantBefore` alone. No new dependency:
  `check` uses `evaluate` from `calculus` only. The `shortcut:` comment is gone.
- 2026-12-05 — build_T044: the no-after-state shape (`counterexample` and `variantBefore`, no `after` or
  `variantAfter`) follows Claude's recommendation, pending Lars's ruling. Its tests are in `loops.test.ts` under the
  describe `pending ruling: a refuted step whose body has no after-state` (an `abort` body, a nested loop passing the
  step bound, an alternative with an undefined guard), plus the existing specification-statement test, renamed with the
  prefix `pending ruling:` and now expecting `variantBefore: 1n`.
- 2026-12-05 — build_T044 lz-tdd cycles (9 cycles, 1 test-after):
  1 sequence of two assignments | red: 1 failed, 18 passed (19) | green: compose case | refactor: none;
  2 alternative branch failing to lower the variant | red: 1 failed, 19 passed (20) | green: (scalar -> array) for
  `run`, `failedStep` searches every after-state | refactor: none;
  3 local block | red: 1 failed, 20 passed (21) | green: local case | refactor: none;
  4 local block shadowing a variable | red: 1 failed, 21 passed (22) | green: restore shadowed values | refactor:
  Extract Function `withScopeClosed`;
  5 skip | red: 1 failed, 22 passed (23) | green: skip case | refactor: none;
  6 true assertion | red: 1 failed, 23 passed (24) | green: assertion case | refactor: none;
  7 nested loop | red: 1 failed, 24 passed (25) | green: bounded `repeated` | refactor: none;
  8 pending ruling, abort body | red: 1 failed, 25 passed (26) | green: `failedStep` falls back to `variantBefore` |
  refactor: none;
  test-after: pending ruling, nested loop passing the step bound (pins the bound);
  9 pending ruling, undefined guard | red: 1 failed, 27 passed (28) | green: `openCommands` shared by alternative and
  repetition | refactor: Move Function `countingWith` to module scope.
- 2026-12-05 — build_T044 Verify (T044's block, which is T014's check targets): exit 0; `npm ci` then
  `nx run-many -t typecheck lint test -p check`: 3 tasks succeeded (check tests 48 passed). `node tools/public-paths.ts`
  exit 0.
- 2026-12-05 — build_T044, orchestrator follow-up: `repeated` in `run.ts` is now an iterative `for` loop over a mutable
  current state and a step counter, same behaviour and same `stepBound` (1000): the guards are checked before the bound,
  so at most 1000 body runs, as before.
  test-after | come from running loops nested two levels deep in the body, each running hundreds of steps | did not
  reproduce: it passed under the recursive version in Node.js (a nested loop finishes before the outer loop's next step,
  so call depths add rather than multiply); kept as a characterization of the exact after-state |
  refactor: recursion replaced by a loop, 49 tests green.
- 2026-12-05 — build_T044 Verify after the follow-up: exit 0; `npm ci` then `nx run-many -t typecheck lint test -p
  check`: 3 tasks succeeded.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t044-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      112ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t044-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      43ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t044-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t044-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      88ms
    Cache:             9/9 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
