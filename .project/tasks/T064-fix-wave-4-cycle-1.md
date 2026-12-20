---
id: T064
title: Fix wave 4 cycle 1 review findings in T010
wave: 22
deps: [T010]
status: done
agent: build_T064
base: b2f0e3451c9aae17c95383fd60ca41d7a4203dc9
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/entry.test.ts
  - packages/calculus/src/loops.test.ts
  - packages/calculus/src/statements.test.ts
---

# T064 — Fix wave 4 cycle 1 review findings in T010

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
- At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: this wave's share is T010/AC1 (PLAN.md Intent coverage), which fails above: `statements.test.ts` at ec0ef4f has no assignment-target refusal. The wave's product also accepts a logical constant in an assigned value and in a local declaration's value (probe at ec0ef4f: `assign(['x'], [x + N])` and `local({ t: N }, skip())` both accepted), the C7 clauses that T040/AC1 owns. The rest holds at ec0ef4f: statement forms with `wlp` and `wp`, E6 (criterion SC4, `statements.test.ts:66-74`, `:282-289`), the guard refusal, the `entry(x)` read-back; held-out E4 (`packages/calculus/src/division.test.ts`) and E5 (`packages/calculus/src/quantifiers.test.ts`), E18 (`entry.test.ts:79-169`), E19 (`:27-75`) and E20 (`:226`) pass in the calculus job of run 47499708932. N9 is dismissed. fix: already carried by the landed repair T040 (75d3d63): measured at the review base, the target-refusal test is at `statements.test.ts:300-309`, and `assign` and `local` refuse a constant in a value with `assign: value 1 uses the logical constant N, and a logical constant cannot appear in a statement` and `local: the value of t uses the logical constant N, ...`; run 50550002029 success. Supply the T040 repair-evidence receipt.

### t010_ac1
Criterion: (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20).
- (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20). — found: at ec0ef4f, `statements.test.ts` has the guard refusal (`packages/calculus/src/statements.test.ts:222-230`) but no test of a logical constant as an assignment target; `rg` for `constant(` in that file finds only the guard test (line 224). The only target-refusal test is T008's `packages/calculus/src/constants.test.ts:75-82`, outside the file the criterion names. Everything else holds: per-form `wlp`/`wp` read-backs for abort, repetition, local, assertion, specification statement and alternative plus the per-form identity table (`statements.test.ts:40-220`), E6 at `:66-74` and `:282-289`, and `entry.test.ts` with the read-back (`:172`, `:193`), E18 in nine places (`:79-169`), E19 (`:27-75`) and E20 (`:226`), passing in node and chromium in run 47499708932. fix: already carried by the landed repair T040 (75d3d63, original 5e9cb93), which adds the test at `packages/calculus/src/statements.test.ts:300-309` of the review base (title "refuses a logical constant as an assignment target, naming the place", the existing `assign: target 1 is the logical constant X, and a logical constant cannot be assigned` message). Measured at the review base: the test is present, the probe's `assign([constant('X')], [integer(1n)])` throws that message, and check run 50550002029 at 82652c8 (same product files as 9ef0500) is success in every job. Supply a `review_findings.py repair-evidence` receipt for T040 and re-review against it; no new product fix is needed. The pending duplicate T042 (wave 13) carries the same finding and is not needed.

## Log

- 2026-12-20 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
- 2026-12-20 — build_T064: measured every finding at HEAD b2f0e34 by reading the named tests; no product or test
  change needed, so no file under `files` changed.
  - t010_ac1 (no assignment-target refusal in `statements.test.ts`): gone. Pinned by
    `packages/calculus/src/statements.test.ts` `assign` > "refuses a logical constant as an assignment target, naming
    the place" (`assign([constant('X')], [integer(1n)])` throws `assign: target 1 is the logical constant X, and a
    logical constant cannot be assigned`); the guard refusal stays pinned by `guard` > "refuses a logical constant in
    its condition, naming the place".
  - sc4 (constant accepted in an assigned value and a local declaration's value): gone. Pinned by
    `statements.test.ts` `assign` > "refuses a logical constant in an assigned value, nested or whole, naming the
    place" (`y := x + 2 * N` throws `assign: value 2 uses the logical constant N, ...`) and `local` > "refuses a
    logical constant in the value of a local declaration, naming the place" (`t = x + N` throws `local: the value of
    t uses the logical constant N, ...`). The rest of sc4 (E4, E5, E6, E18 to E20, `entry(x)` read-back) was judged
    holding by the review and is untouched.
  - Verify (without the leading `npm ci`): `ls` of the three test files ok, then
    `npm exec -- nx run-many -t typecheck lint test -p calculus`: 3 tasks succeeded (3 cache hits), exit 0.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T008 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T013 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T019 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      58ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  ```
- 2026-12-20 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      38ms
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
- 2026-12-20 — orchestrator regression Verify of T038, T039, T063 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      47ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t064-verify): pass, exit 0; output tail:
  ```
    Run duration:      42ms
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
