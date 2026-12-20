---
id: T045
title: Fix wave 5 cycle 2 review findings in T014
wave: 15
deps: [T014, T044]
status: done
agent: build_T045
base: 25dec3b2645b30af1077efd96359b3c6bf86b129
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/loops.test.ts
---

# T045 — Fix wave 5 cycle 2 review findings in T014

## Context

Repair task created from the wave 5 cycle 2 review of T014.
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
- `check` API (`@nuenen/check`; T007 declares these types, T016 adds `loadSolver`, and later tasks fill in behaviour): `check(program: Program, options?: CheckOptions): Promise<readonly ObligationResult[]>` gives one result per obligation, in the order `obligations` returns them. `CheckOptions` is `{ correctness?: 'total' | 'partial'; domain?: Readonly<Record<string, { min: bigint; max: bigint } | 'boolean'>>; samples?: number; seed?: number; budgetMs?: number; workers?: number; loadSolver?: () => Promise<SolverSeam> }`, and `workers` is honoured from T018. `ObligationResult` is a union on `kind`: `'proved by rule'`, `'proved by the solver'` and `'proved over a domain'` carry `premises: readonly Premise[]`, never empty; `'refuted'` carries `counterexample: State`, plus `after: State`, `variantBefore: bigint` and `variantAfter: bigint` for `'step lowers the variant'` and `variant: bigint` for `'variant positive while a guard holds'`; `'checked by sampling'` carries `samples: number` and `seed: number`; `'unknown'` carries `budgetMs: number` and `reason: string`; `'refused'` carries `reason: RefusalReason`, a string literal union whose every member some code path produces. Every result carries `obligation: ObligationName`. `Premise` is `{ readonly number: number; readonly statement: string }`, and every proved result in M001 carries premises 1 and 2 of the design spec. — found: the cycle 1 failure is fixed for bodies built from `skip`, `assertion`, `compose`, `alternative`, `local` and assignments (`loops.test.ts:204` to `:317`), and the no-state shape follows Lars's ruling ("1-2: OK", recorded in SYNTHESIS `## Settled`: a body that reaches no state leaves out `after` and `variantAfter`, "a body that reaches a state reports all of them"). The same criterion still fails for a different reason: a body holding a nested loop. `repeated` (`packages/check/src/run.ts`, the `for` loop) follows only the first open guard (`const [first] = open`), and `failedStep` (`packages/check/src/loops.ts`) falls back to `{ variantBefore }` when the one state it gets lowers the variant. Measured with the probe: an outer loop `do i < n -> (nested loop) od` with variant `n - i`, checked at `i = 0, n = 1`, whose nested loop has the guards `i = 0 -> i := 1` and `i = 0 -> i := -1` and an invariant (`i = 1 or i = -1`) that does not hold on entry, so the outer `'step lowers the variant'` is refuted. With the `i := 1` guard first, `check` returns `{ kind: 'refuted', counterexample: { n: 1n, i: 0n }, variantBefore: 1n }` with no `after` or `variantAfter`, although the body reaches `i = -1` from that state, where `n - i` is 2. With the two guards swapped, the same program gives `after: { n: 1n, i: -1n }`, `variantAfter: 2n`. The body reaches a state from the counterexample, so neither the contract nor the ruling allows leaving the two fields out, and the report depends on the order the guards are written in. fix: in `packages/check/src/run.ts`, make `repeated` return every state the nested loop can end in, following every open guard at each step as `alternative` already does (keep a bound on the total work, for example the existing `stepBound` counted over all branches, and give no state only when that bound is passed), so `failedStep` sees a failing after-state whenever one is reachable. Add a `loops.test.ts` case with the nested loop above (lowering guard first) expecting `after: { i: -1n, n: 1n }`, `variantBefore: 1n`, `variantAfter: 2n`. The remaining case, a nested loop whose refuted step is caused by its invariant not holding while every reachable state lowers the variant, still reaches a state, and the ruling's text says such a body "reports all of them"; the orchestrator should confirm with Lars whether that case reports the first reached state (with a `variantAfter` below `variantBefore`) or joins the no-state shape, and record the answer in SYNTHESIS `## Settled`.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 5 cycle 2
- 2026-12-05 — build_T045 implementation: `repeated` in `packages/check/src/run.ts` now follows every open guard of a
  nested loop, breadth first over a queue, visiting each distinct state once (a path back to a visited state ends with
  no state), and returns every state where no guard is open; a state where a guard is undefined ends that path with no
  state. The existing `stepBound` (1000) now counts states visited across all paths, and the states found when it is
  reached are returned. Still iterative. `failedStep` in `loops.ts` is unchanged. The report no longer depends on the
  order of a nested loop's guards.
- 2026-12-05 — build_T045 test names: the no-state tests from T044 now state the behaviour, following Lars's ruling in
  SYNTHESIS `## Settled`: the describe `a refuted step whose body has no after-state`, the specification-statement test
  `leave out the state after a specification statement body, ...`, and the nested-loop test renamed to `... whose nested
  loop returns to a state it was in and never ends ...` (that loop now ends by cycle detection, not by the bound); the
  comment calling the shape pending is gone. Assertions unchanged.
- 2026-12-05 — build_T045 ruled case: a refuted step whose body reaches states that all lower the variant (a nested
  loop whose invariant does not hold on entry) stays `refuted` with `counterexample` and `variantBefore` and leaves out
  `after` and `variantAfter`, following Lars's ruling of 2026-12-05 ("1: OK"). Pinned in `loops.test.ts` under the
  describe `a refuted step whose body reaches only states that lower the variant`. Recording the ruling in SYNTHESIS
  `## Settled` is left to the orchestrator.
- 2026-12-05 — build_T045 lz-tdd cycles (2 cycles, 3 test-after):
  1 every guard of a nested loop, lowering guard first (reviewer's case) | red: 1 failed, 49 passed (50) /
  AssertionError: expected { kind: 'refuted', …(3) } to strictly equal { kind: 'refuted', …(5) } | green: (scalar ->
  array), `repeated` explores every open guard over a queue with a visited set | refactor: none;
  test-after | every guard of a nested loop, guards swapped | pins order independence;
  2 a nested loop's end state found when another path never ends | red: 1 failed, 51 passed (52) / AssertionError:
  expected { kind: 'refuted', …(3) } to strictly equal { kind: 'refuted', …(5) } | green: (constant -> scalar), the
  bound returns the states found | refactor: Consolidate Conditional Expression, the bound joins the loop condition;
  test-after | a nested loop reaching a new state at every step passes the step bound, no after-state | pins the bound;
  test-after | a body reaching only states that lower the variant, no after-state | pins Lars's ruling ("1: OK").
- 2026-12-05 — build_T045 Verify: exit 0; `npm ci` then `nx run-many -t typecheck lint test -p check`: 3 targets
  succeeded (check tests 54 passed). `node tools/public-paths.ts` exit 0. `nx format:check` on the two changed files
  clean after `format:write` reflowed two test lines.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t045-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      49ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t045-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      47ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t045-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t045-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-05 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t045-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      48ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
