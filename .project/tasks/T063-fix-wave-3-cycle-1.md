---
id: T063
title: Fix wave 3 cycle 1 review findings in T008
wave: 21
deps: [T008, T039]
status: done
agent: build_T063
base: a8a3d1cf1c221106a96b60d7d4f92a39c6b35bc5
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

# T063 — Fix wave 3 cycle 1 review findings in T008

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

1. At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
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
Criterion: At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: this wave's division share (T008/AC2) passes, with held-out E4 recorded passing (`division.test.ts`, run 47471616160) and held-out E5 passing (`quantifiers.test.ts`, same run); but the `wlp` and `wp` this wave reads back for a quantifier capture a logical constant, giving a precondition that holds where the postcondition fails after the assignment (measured, T008's first finding, `packages/calculus/src/index.ts:268-286` at fb6e952). The statement forms, the refusal of a constant in values and guards (C7), and E18 to E20 belong to T010, T040 and later tasks. N9 is dismissed. fix: as T008's first finding: repaired by T038 and T039; supply their repair-evidence receipts.

### t008_ac1
Criterion: `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5).
- `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5). — found: the file builds both quantifiers, reads back `wlp` and `wp` with renaming, and shows E5 (21 tests, node and chromium, run 47471616160), but the renaming it reads back is unsound when a logical constant is present. In `substitute` (`packages/calculus/src/index.ts:268-286` at fb6e952) both the decision to rename and the names a fresh dummy avoids come from `freeNames`, which returns nothing for a constant (`index.ts:390-394`), while `evaluate` reads a constant and a bound dummy from the same `State` by name (`index.ts:435-437`). Measured by importing fb6e952's `index.ts` in Node.js 26.13.1: (a) Q = `forall('i', 0 <= i and i < n, i <= y + constant('i1'))`, `wlp(assign(['y'], [variable('i')]), Q)` renames the dummy to `i1`, capturing the constant; in `{ n: 2n, i: 0n, i1: -1n }` the precondition evaluates `true` while Q after the assignment (`y: 0n`) evaluates `false`; (b) Q = `forall('i', 0 <= i and i < n, i <= y)`, `wlp(assign(['y'], [constant('i')]), Q)` keeps dummy `i` and puts `constant('i')` under it; in `{ n: 2n, i: -1n }` the precondition evaluates `true` while Q after the assignment (`y: -1n`) evaluates `false`. `packages/calculus/src/constants.test.ts:112-133` pins output (a). fix: already carried by the landed repairs T038 (6042f82, adds the constants of the range, term and values to the names a fresh dummy avoids) and T039 (a8277c7, lets a constant in a mapped value force the rename); at review base 2853cbb case (a) gives dummy `i2` with both evaluations `false` (measured), and case (b) is refused by `assign` under INTENT C7 (T040). Supply `review_findings.py repair-evidence` receipts for T038 and T039 and re-review against them; no new product fix is needed.

### t008_interface_contract
Criterion: `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).
- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007). — found: the builders, `skip`, `assign`, `compose`, `wlp`, `wp` and `substitute` keep their signatures and freeze every node, but `substitute` under a quantifier captures a logical constant, as measured in the finding above (`index.ts:268-286` at fb6e952); the contract's `State` holds constants and dummies in one namespace, so the capture changes the predicate's value. fix: the same defect as the finding above, already repaired by T038 and T039; supply their repair-evidence receipts.

## Log

- 2026-12-20 — created by dispatch_driver.py fix-tasks from wave 3 cycle 1
- 2026-12-20 — build_T063: all three findings (sc4, t008_ac1, t008_interface_contract) name one defect, `substitute` under a quantifier capturing a logical constant. Measured at HEAD a8a3d1c with a scratch probe importing `packages/calculus/src/index.ts` in Node.js 26.13.1: case (a) `wlp(assign(['y'], [variable('i')]), forall('i', 0 <= i and i < n, i <= y + constant('i1')))` renames the dummy to `i2`; in `{ n: 2n, i: 0n, i1: -1n }` the precondition evaluates `false` and the predicate after the assignment (`y: 0n`) evaluates `false`, so they agree. Case (b) `assign(['y'], [constant('i')])` throws "assign: value 1 uses the logical constant i, and a logical constant cannot appear in a statement" (INTENT C7). Defect gone; no product code changed, no test added.
- 2026-12-20 — build_T063: tests that already pin each case: `packages/calculus/src/constants.test.ts`, describe "substitution for a program variable": "renames a capturing dummy to a name no logical constant in the quantifier has" (case (a), exact output `i2`), "keeps a renamed dummy off a logical constant’s name, so the precondition agrees with the predicate after the assignment" (case (a), the reviewer's evaluation), "renames a dummy named like a logical constant in the substituted value" and "...so the result agrees with the predicate at y equal to that constant" (case (b) at the `substitute` level, the reviewer's state `{ n: 2n, i: -1n }`); `packages/calculus/src/statements.test.ts`, describe "assign": "refuses a logical constant in an assigned value, nested or whole, naming the place" (case (b) at `assign`).
- 2026-12-20 — build_T063: Verify (leading `npm ci` left out): the six `ls` paths exist; `npm exec -- nx run-many -t typecheck lint test -p calculus` exit 0, 3 tasks succeeded (3 replayed from cache, no input changed).
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      46ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T010 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T013 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  ```
- 2026-12-20 — orchestrator regression Verify of T019 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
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
  npm notice run nx format:check --all
  ```
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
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
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t063-verify): pass, exit 0; output tail:
  ```
    Run duration:      53ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T002 retired: superseded by T037
