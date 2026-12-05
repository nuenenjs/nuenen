---
id: T038
title: Fix wave 3 cycle 1 review findings in T008
wave: 10
deps: [T008]
status: done
agent: build_T038
base: 756522d4cf8aa211289df95b52b15b6a0d81db85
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

# T038 — Fix wave 3 cycle 1 review findings in T008

## Context

Repair task created from the wave 3 cycle 1 review of T008.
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
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: the `wlp` and `wp` read back for a quantifier can capture a logical constant whose name equals the renamed dummy, giving a precondition that holds where the postcondition fails after the assignment (T008's first finding, `packages/calculus/src/index.ts:268-287`, measured with the probe described there). fix: as T008's first finding.

### t008_ac1
Criterion: `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
- `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5). — found: the renaming picks a fresh dummy that can equal the name of a logical constant in the quantifier, and that constant is then captured. `substitute` (`packages/calculus/src/index.ts:268-287`) builds the `taken` set for `freshName` from `freeNames`, which returns no name for a constant (`index.ts:390-394`), while `evaluate` reads a constant and a bound dummy from the same `State` record by name (`index.ts:435-437` and `index.ts:463`), as the contract's `State` (IF3, "holds logical constants by name") requires. Measured: for Q = `forall('i', 0 <= i and i < n, i <= y + constant('i1'))`, `wlp(assign(['y'], [variable('i')]), Q)` returns `forall('i1', ..., i1 <= i + constant('i1'))`; in the state `{ n: 2n, i: 0n, i1: -1n }`, `evaluate` gives `true` for that precondition, while Q in the state after `y := i` (`y: 0n`) evaluates to `false`. So `wlp` of a quantifier gives a precondition that holds where the postcondition fails after the assignment, the defect class of first-slice required test 1. `constants.test.ts:401-422` ("renames a capturing dummy without counting a logical constant as a variable name") pins exactly this output. The quantifier, empty-range and other renaming tests pass (CI run 47471616160, `quantifiers.test.ts` 21 tests in node and chromium). fix: in the quantifier case of `substitute`, add the name of every logical constant occurring in the range, the term and the mapped values to the set given to `freshName` (a walk that collects constant names beside `freeNames`), so a renamed dummy never equals a constant's name; change `constants.test.ts:401-422` to expect a dummy that avoids `i1` (here `i2`), and add a test that `evaluate` of that `wlp` agrees with `evaluate` of Q in the state after the assignment, for the state above.

### t008_interface_contract
Criterion: `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).
- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007). — found: the builders, `skip`, `assign`, `compose`, `wlp` and `wp` keep their contract signatures and freeze every node, but `substitute` under a quantifier captures a logical constant whose name equals the fresh dummy, as measured in the finding above (`index.ts:268-287`). fix: the same change as the finding above; it is one defect.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 3 cycle 1
- 2026-12-05 — build_T038: in the quantifier case of `substitute` (`packages/calculus/src/index.ts`), the names a
  fresh dummy avoids now include every logical constant in the range, the term and the mapped values (new
  `constantNames` walk beside `freeNames`). `constants.test.ts` gains a test that `evaluate` of the `wlp` agrees with
  `evaluate` of Q after `y := i` in the state `{ n: 2n, i: 0n, i1: -1n }`, and the test that pinned the capturing
  output now expects the dummy `i2`. One lz-tdd cycle: red `Tests  1 failed | 11 passed (12)` /
  `AssertionError: expected true to be false`; green: constant names added to the set given to `freshName`, after
  which only the pinned test failed and was changed; refactor: none (merging the two walks declined). calculus node
  suite 139 passed. Verify (Git Bash, worktree root, `NX_ISOLATE_PLUGINS=false`): exit 0, `typecheck`, `lint`, `test`
  for calculus, 3 tasks succeeded. `source-overlap` clean on both changed files; `public-paths` exit 0.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t038-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      47ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-05 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t038-verify): pass, exit 0; output tail:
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
- 2026-12-05 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t038-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-05 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t038-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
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
