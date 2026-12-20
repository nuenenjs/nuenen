---
id: T042
title: Fix wave 4 cycle 1 review findings in T010
wave: 13
deps: [T010]
status: done
agent: build_T042
base: 154edb41fd3ce835fc8970d5cf07e8e2b32e83d2
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/entry.test.ts
  - packages/calculus/src/loops.test.ts
  - packages/calculus/src/statements.test.ts
---

# T042 — Fix wave 4 cycle 1 review findings in T010

## Context

Repair task created from the wave 4 cycle 1 review of T010.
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
2. (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
3. Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.

## Verify

```bash
set -e
(
ls packages/calculus/src/statements.test.ts packages/calculus/src/loops.test.ts packages/calculus/src/entry.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
)
```

Heavy: no

## Review findings

### sc4
Criterion: At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: (1) the builder accepts a logical constant in an assigned value and in a local declaration's value: probe, `assign(['x'], [constant('X')])`, `assign(['x'], [add(x, constant('X'))])` and `local({ t: { type: 'integer', value: constant('X') } }, skip())` all build without error; `assign` refuses only a constant target (`index.ts:304-320`) and `local` only `entry` (`index.ts:264-274`); only `guard` refuses a constant (`index.ts:228-240`). INTENT C7 and SYNTHESIS Settled ("Where the builder refuses a logical constant") require all four places. (2) the weakest precondition read back for an assignment with a partial term is not the ruled one: `wp(x := x div y, x = 1)` is `and(y != 0, (x div y) = 1)` and evaluates to `undefined` at y = 0 (probe; `index.ts:1356-1361`), against Lars's "2: OK" on the `cand` join. The rest holds: every statement form built with `wlp` and `wp` (`statements.test.ts`), quantifiers with held-out E5 (`quantifiers.test.ts`) and division operators with held-out E4 (`division.test.ts`) passing in node and chromium in CI 47505051706; E6 at `statements.test.ts:66-74`, `:282`; the target refusal (`constants.test.ts:75-83`) and guard refusal (`statements.test.ts:222-230`); the specification statement with `entry(x)` (`entry.test.ts:172`, `:193`); held-out E18 (`entry.test.ts:80-157`), E19 (`:28`, `:42`, `:54`) and E20 (`:226`) passing in CI 47505051706. N9 dismissed. fix: in `packages/calculus/src/index.ts`, refuse a constant anywhere in each assigned value (`assign`) and each declared value (`local`) with `constantNames`, as `guard` does, with a `TypeError` naming the builder, the place and the constant, and test each in `statements.test.ts`; make `wp` join definedness with `cand` as in T010's interface finding; restate the tests that assign a constant (`constants.test.ts` renaming tests, T012's `domain-and-sampling.test.ts:332`, `:346`) with the constant in a condition, as T040 acceptance 1, 2 and 5 state.

### t010_ac1
Criterion: (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
- (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20). — found: `statements.test.ts` holds the guard refusal (`statements.test.ts:222-230`) but no test of a logical constant as an assignment target; the only such test is T008's `constants.test.ts:75-83`, outside the file the criterion names (searched `statements.test.ts` for "logical constant": one hit, the guard). The rest holds: every form built with `wlp` and `wp` (`statements.test.ts:39-143` per form, `:143-220` the identity table), E6 at `:66-74` (empty repetition) and `:282` (empty alternative); `entry.test.ts` reads back the specification statement with `entry(x)` (`:172`, `:193`), refuses `entry` in nine places with the place named (`:80-157`, E18), refuses a constant and variable clash and a constant and dummy clash naming both, case-sensitively (`:28`, `:42`, `:54`, E19), and shows `entry(x)` outside the frame equal to `x` (`:226`, E20); all passed in node and chromium in CI 47505051706. fix: add to `packages/calculus/src/statements.test.ts` a test whose title contains "logical constant as an assignment target" that expects `assign` with a constant target to throw the existing `assign: target N is the logical constant X, and a logical constant cannot be assigned` message (as T040 acceptance 1 states).

### t010_interface_contract
Criterion: Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition.
- Statement forms (T010 sets them): `abort()`, `guard(condition: Expression, body: Statement): GuardedCommand`, `alternative(commands: readonly GuardedCommand[])`, `repetition(commands: readonly GuardedCommand[], options: { invariant: Expression; variant: Expression })`, `local(declarations: Readonly<Record<string, { type: VariableType; value: Expression }>>, body: Statement)`, `assertion(predicate: Expression)` and `specificationStatement(parts: { frame: readonly string[]; precondition: Expression; postcondition: Expression })` build `Statement` values; `wlp` and `wp` cover every form, and `entry(name)` is accepted only inside a specification statement's postcondition. — found: `wp` joins each definedness condition to the rest with plain `and` through `conjoin` (`packages/calculus/src/index.ts:490-497`): assignment at `:1356-1361`, alternative at `:1368-1380`, local block at `:1385-1396`. Lars's ruling, verbatim "2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that.", requires the `cand` join (SYNTHESIS Settled, "Definedness in `wp`"). Probe: `wp(assign(['x'], [div(x, y)]), x = 1)` is `{"kind":"and","left":(y != 0),"right":((x div y) = 1)}` and `evaluate` of it at `{ x: 4, y: 0 }` is `undefined`, where the ruled `cand` form gives `false`. The signatures, the `entry` placement (`refuseEntry` in every builder, `index.ts:264-320`) and coverage of every form otherwise hold. fix: in `packages/calculus/src/index.ts` `weakest`, join the definedness of the assigned values, of an alternative's guards and of a local block's declared values to the rest with `cand`, definedness first, giving the rest unchanged where definedness is `true`; leave `wlp` as it is. Restate the T010/AC3 identity with `cand` and the two `wp` expectations in `division.test.ts`, as T040 acceptance 2 to 4 state.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
- 2026-12-20 — build_T042 (confirmation-only, per Lars 2026-12-05 "1-2: OK"): measured each finding at HEAD 154edb4; no product or test change.
  - sc4 (1) constant in an assigned value and a local declaration's value: fixed. Pinned by `packages/calculus/src/statements.test.ts` "refuses a logical constant in an assigned value, nested or whole, naming the place" and "refuses a logical constant in the value of a local declaration, naming the place" (nested cases), and `packages/calculus/src/readme.test.ts` "refuses a logical constant in %s" (whole `assign(['x'], [constant('X')])` and `local({ t: { type: 'integer', value: constant('X') } }, skip())`, guard, target). A search for `assign` with a constant value found no other caller outside refusal tests; `constants.test.ts:78` is the target refusal.
  - sc4 (2) and t010_interface_contract, `wp` definedness joined with `cand`: fixed. Pinned by `statements.test.ts` describe "wp joins definedness with cand" (assignment, including `evaluate` at `{ x: 4n, y: 0n }` giving `false`; alternative's guards; local block's declared value), the "is wp(S, true) cand wlp(S, Q) in every state" table, and `division.test.ts` "... joined with and in wlp and with cand in wp" (two tests).
  - t010_ac1, constant as an assignment target in `statements.test.ts`: fixed. Pinned by `statements.test.ts` "refuses a logical constant as an assignment target, naming the place", expecting `assign: target 1 is the logical constant X, and a logical constant cannot be assigned`.
  - Agrees with `.project/review/wave-4.cycle2.md` (pass at HEAD) and fix task T064.
  - Verify (without `npm ci`): `ls` of the three test files ok; `npm exec -- nx run-many -t typecheck lint test -p calculus`: 3 tasks succeeded (0/3 cache hits on the first run, 3/3 on the rerun after the working tree matched HEAD again). Pass.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      28ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      71ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      43ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T013 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T019 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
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
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      52ms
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
- 2026-12-20 — orchestrator regression Verify of T038, T039 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t042-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T002 retired: superseded by T037
