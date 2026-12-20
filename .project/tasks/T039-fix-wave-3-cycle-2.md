---
id: T039
title: Fix wave 3 cycle 2 review findings in T008
wave: 11
deps: [T008, T038]
status: done
agent: build_T039
base: 3706d73512f33e56c39a6a8a803ef33d37bd19b8
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/conditional.test.ts
  - packages/calculus/src/constants.test.ts
  - packages/calculus/src/division.test.ts
  - packages/calculus/src/evaluate.test.ts
  - packages/calculus/src/quantifiers.test.ts
  - packages/calculus/src/subrange.test.ts
---

# T039 — Fix wave 3 cycle 2 review findings in T008

## Context

Repair task created from the wave 3 cycle 2 review of T008.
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

1. At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
2. `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
3. `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).

## Verify

```bash
set -e
(
ls packages/calculus/src/quantifiers.test.ts packages/calculus/src/division.test.ts packages/calculus/src/subrange.test.ts packages/calculus/src/constants.test.ts packages/calculus/src/evaluate.test.ts packages/calculus/src/conditional.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
)
```

Heavy: no

## Review findings

### sc4
Criterion: At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: the `wlp` and `wp` read back for a quantifier still capture a logical constant, now when a mapped value holds a constant named like the dummy and no rename is triggered (`packages/calculus/src/index.ts:273-285`); measured with the probe in T008's first finding (`wlp(assign(['y'], [constant('i')]), forall('i', 0 <= i and i < n, i <= y))` evaluates `true` in `{ n: 2n, i: -1n }` while the postcondition after the assignment evaluates `false`). fix: as T008's first finding.

### t008_ac1
Criterion: `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
- `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5). — found: the cycle 1 case is fixed, but the same criterion fails for a different reason. T038 adds the logical constants of the range, the term and the mapped values to the names a fresh dummy avoids (`index.ts:275-283`, `constantNames` at `index.ts:424-453`), yet the decision whether to rename at all still looks only at the free names of the mapped values (`valueNames` from `freeNames`, `index.ts:273-274`), and `freeNames` returns nothing for a constant (`index.ts:396-399`). So a mapped value that contains a logical constant named like the dummy is put under the binder unrenamed, and `evaluate` then reads that constant from the dummy's binding, because a constant takes its value from the state by name (`index.ts:473-474`). Measured: for Q = `forall('i', 0 <= i and i < n, i <= y)`, `wlp(assign(['y'], [constant('i')]), Q)` returns `forall('i', 0 <= i and i < n, i <= constant('i'))`; in the state `{ n: 2n, i: -1n }` `evaluate` gives `true` for that precondition, while Q in the state after the assignment (`y: -1n`) gives `false`. Neither input has the clash: Q has no constant and the statement has no binder; substitution creates it. That is a precondition that holds where the postcondition fails after the assignment, the defect class of first-slice required test 1. The cycle 1 case now holds (probe: `forall('i2', ...)`, `evaluate` `false` and `false`; `constants.test.ts:112-133` and `135-151`), and `quantifiers.test.ts` (unchanged) passes 21 tests in node and chromium in CI run 47478550340. fix: in the quantifier case of `substitute`, compute the names that force a rename from both `freeNames` and `constantNames` of the mapped values (so `valueNames.includes(dummy)` also sees a constant named like the dummy); the `taken` set already covers the rest. Add a test in `constants.test.ts` that `wlp(assign(['y'], [constant('i')]), forall('i', 0 <= i and i < n, i <= y))` renames the dummy (to `i1`) and that `evaluate` of it in `{ n: 2n, i: -1n }` agrees with `evaluate` of Q in that state with `y: -1n`.

### t008_interface_contract
Criterion: `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).
- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007). — found: the builders, `skip`, `assign`, `compose`, `wlp` and `wp` keep their contract signatures, and a renamed dummy no longer lands on a constant's name, but `substitute` under a quantifier still captures a logical constant in a mapped value whose name equals the dummy, because that case never triggers a rename (`index.ts:273-285`), as measured in the finding above. fix: the same change as the finding above; it is one defect.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 3 cycle 2
- 2026-12-05 — build_T039: in the quantifier case of `substitute` (`packages/calculus/src/index.ts`), the dummy is now renamed when any mapped value mentions its name as a free variable or as a logical constant; the fresh name still avoids every free and constant name of the range, the term and the mapped values. Both sets come from one new function, `mentionedNames`. `constants.test.ts` pins the reviewer's case: `wlp(assign(['y'], [constant('i')]), forall('i', 0 <= i and i < n, i <= y))` renames the dummy to `i1`, and `evaluate` of it in `{ n: 2n, i: -1n }` agrees with `evaluate` of the predicate there with `y: -1n`.
- 2026-12-05 — build_T039 lz-tdd cycles: 1 | renames a dummy named like a logical constant in the assigned value | red: `Tests  1 failed | 12 passed (13)` / term dummy expected `i1`, received `i` | green: the rename decision reads `constantNames` of the mapped values beside `freeNames` | refactor: Extract Function `mentionedNames` (removes two duplicated free-plus-constant unions, adds one function). test-after | the same case's `evaluate` agreement in `{ n: 2n, i: -1n }`.
- 2026-12-05 — build_T039 probe `<scratchpad>/capture-matrix.ts`: `cases 608, failing cases 76` at base, `cases 608, failing cases 0` and exit 0 after the fix. calculus node suite: 10 files, 141 tests passed.
- 2026-12-05 — build_T039 Verify (task block, from the worktree root in Git Bash with `NX_ISOLATE_PLUGINS=false`): exit 0, `npm ci` then typecheck, lint and test on `calculus`, 3 tasks succeeded. `node tools/source-overlap.ts` clean on both changed files; `node tools/public-paths.ts` exit 0.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t039-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t039-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 4 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.6s
    Cache:             4/6 hit (67%)
    Critical path:     1.5s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-05 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t039-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      26ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t039-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t039-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-05 — orchestrator regression Verify of T002 retired: superseded by T037
