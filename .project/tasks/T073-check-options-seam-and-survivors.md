---
id: T073
title: Validate check's options in one place, answer a failing solver seam, and pin check's survivors
wave: 20
deps: [T072]
status: done
agent: build_T073
base: 8858eac2bf1cf6d4528556e100cc1a678e4a96ca
worktree: null
task_branch: null
files:
  - packages/check/src
  - packages/check/src/seam-failures.test.ts
  - packages/check/README.md
  - packages/check/docs
---

# T073 — Validate check's options in one place, answer a failing solver seam, and pin check's survivors

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left three more `check` findings open; the code at
the recovery base 1c2a070 is unchanged since, and T072 changes `declared.ts`, `decide.ts`, `options.ts` and
`results.ts` before this task. Finding 49 (major): 46 mutants of `mutate.yml` run 50624361324 have no killing test
(`docs/records/mutation/check.md`, "After the milestone review fixes", in the parked record T025 re-applies): the
one-point guard that refuses a point value naming the dummy or not defined everywhere (`one-point.ts` line 36, the fix
of finding 13); the refusal of a domain entry its subrange narrows to nothing (`decide.ts` lines 185 and 186, never
run); an empty domain entry for a name the obligation does not read (line 168); `withinType` with a subrange name that
has no entry or a boolean entry (line 202) and with an entry narrower than its subrange (lines 207 and 208);
`localDeclarations` inside a composition, alternative or repetition (`declared.ts` lines 19, 22 and 23), a stray
declared name (line 35), and the rule that drops a name declared twice with different types (lines 40 to 43, 61, 62
and 67). Finding 67 (minor): options are validated in three places with two behaviours: `budgetMs: 1.5` throws but
`samples: 1.5` is refused per obligation; `seed` is never checked (`NaN`, `1.5` and `2 ** 40` are accepted, and another
seed is reported); the comment at the top of `refuseInvalidOptions` claims more than the code checks; an entry disjoint
from its subrange is refused as `empty or inverted domain`. Finding 68 (minor): a custom `loadSolver` whose
`createZ3Adapter` throws, or whose `dispose` rejects, rejects `check()` instead of answering `solver not available`
(`solver.ts`, the `started` promise and `dispose`); re-run at 1c2a070 with a throwing `createZ3Adapter`: `check`
rejects with "boom". Lars, 2026-12-20, "1: OK".

## Approach

- Finding 49: a test kills each listed survivor group in the code as T072 leaves it, or T025 records an equivalence
  with its reason; where T072 removed or rewrote the code a group sits in, test the code that replaced it. Never
  exclude code from `mutate`, add a disable comment or lower a threshold to close one.
- Finding 67: one validation of the numeric options with one behaviour, documented in the README; `seed` is checked
  like the other numbers and the reported seed is the one given; an entry disjoint from its subrange gets a reason of
  its own. Make the comment say what the code checks.
- Finding 68: a seam that fails to create its adapter answers `solver not available` for every obligation that needs
  the solver, and a rejecting `dispose` does not reject `check()`.
- Where a change makes an earlier test's expectation wrong on purpose, restate that test in this diff and say so in
  the Log. `loops.test.ts` must stay fast enough for T046's Verify (`nx run check:test -- loops.test
  --testTimeout=1000`).
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start finding
  68 from the probe above as a failing test. Never run StrykerJS, `test-browser` or `npm run check` locally: the
  orchestrator dispatches `mutate.yml` after this wave's fix tasks land and T025 records the run. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 49) Tests tell apart each survivor group the Context lists, in the code as it stands after T072, among
   them the one-point guard refusing a point value that names the dummy and one not defined everywhere, and a domain
   entry its subrange narrows to nothing coming back refused, never proved.
2. (Finding 67) A test shows `samples` and `budgetMs` given a fraction handled the same way, `seed` given `NaN`, `1.5`
   or `2 ** 40` refused, and an entry disjoint from its subrange refused with its own reason; the README states the
   rule.
3. (Finding 68) `packages/check/src/seam-failures.test.ts` shows a throwing `createZ3Adapter` answering
   `solver not available` and a rejecting `dispose` leaving `check()` resolved with its results.
4. `check` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/check/src/seam-failures.test.ts && npm exec -- nx run-many -t typecheck lint test -p check
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 49, 67, 68 of T025's second
  milestone review)
- 2026-12-21 — build_T073 coder. Measured at HEAD 8858eac first: a seam whose `createZ3Adapter` throws made `check`
  reject with "boom" (the throw ran inside the `then` whose own rejection handler does not cover it); a rejecting
  `dispose` rejected `check` too. The survivor lines of run 50624361324 were mapped onto HEAD: decide.ts 168 is now
  198, 185-186 now the second empty-entry refusal in `enumerate`, 202 now `withinType`'s guard, 207-208 its two
  bounds; T072 replaced `declaredTypes`, `localDeclarations` and the declared-twice clash rule (old declared.ts 19-67)
  by `loopScopes` and `scopedTypes`, so those groups are tested against `loopScopes` (compose, alternative, repetition
  and local cases, its default `[]`) and the innermost-block shadowing that replaced the clash rule.
  fast-check probe (4.11.0): seeds -2147483648 and 2147483647 come back as given; 2147483648, 2 ** 40, 1.5 and NaN come
  back as other seeds, so a valid seed is a whole number in the 32-bit range.
- Decision (Claude's reading, within the task's Approach "one validation of the numeric options with one behaviour"):
  every numeric option throws a `RangeError` from `refuseInvalidOptions`, as `budgetMs` and `workers` already did and as
  the interpreter's `run` does for its numeric options. The refusal reason `sample budget not a positive integer` is
  removed. Restated on purpose: `domain-and-sampling.test.ts` required test 7 now expects the `RangeError` (still never
  reported as checked by sampling), and its row in `solver.test.ts`'s refusal table (required test 8) is removed; a row
  for the new reason `domain entry outside its subrange` is added.
- tddux cycles (one RED, GREEN, REFACTOR per test unless marked PIN):
  - seam-failures "answers solver not available when creating its adapter throws": RED (rejected with "boom"); GREEN:
    `.then(create).catch(() => undefined)` in `solverSession`; REFACTOR none.
  - seam-failures "still resolves with its results when disposing of its adapter rejects": RED (rejected with "dispose
    failed"); GREEN: `dispose` catches the adapter's rejection; REFACTOR none.
  - options "rejects %d samples with a RangeError naming samples" (0, -1, 1.5, NaN) and "rejects seed %d with a
    RangeError naming seed" (NaN, 1.5, 2 ** 40, 2 ** 31, -(2 ** 31) - 1): RED (resolved); GREEN: one range check per
    numeric option in `options.ts`, the per-obligation samples check in `decide.ts` removed; REFACTOR none. The two
    tests went red together in one cycle, since one change turns both green. "reports seed %d as given" (the two
    32-bit ends and 0): PIN.
  - subrange-domains "is refused with a reason of its own when the two are disjoint": RED (got `empty or inverted
    domain`); GREEN: the second empty-entry refusal in `enumerate` answers `domain entry outside its subrange`;
    REFACTOR none.
  - PIN tests for finding 49, each with the mutant it kills, reasoned from the mutant's diff:
    - domain-entries "still refuses the obligation as an empty or inverted domain" (an empty entry for `y`, which
      `x < 0` does not read): kills decide.ts 198 ConditionalExpression and BlockStatement, under which the obligation
      is enumerated over `x` and refuted.
    - subrange-domains "is refused with a reason of its own when the two are disjoint": kills the old 185-186 group
      (the refusal after `withinType`), whose removal would enumerate no state and prove.
    - subrange-domains "refuses a subrange name the domain leaves out": kills `withinType`'s `entry === undefined`
      mutants, under which `entry.min` is read from undefined and `check` rejects. The `entry === 'boolean'` operand is
      equivalent since T072 (inferred): a boolean entry for a subrange name is refused earlier as of another kind, and
      for any other type `typeof type !== 'object'` already returns it; for T025 to record.
    - subrange-domains "enumerates only an entry narrower than its subrange": kills the ConditionalExpression mutants
      on `withinType`'s two bounds, which widen 1..2 to 0 or 5 and refute.
    - local-scope "a loop inside a local block" (four tests: after a statement in a composition, inside an
      alternative, inside an outer loop's body, innermost of two blocks): a `case` label mutated to "" drops the
      block's subrange, so `k = -1` refutes the variant bound; `default`'s `[]` mutated to a non-empty array shifts the
      loop's scope to a string and `check` rejects; reading the outer block's -5..5 instead of the inner 0..1 refutes.
    - one-point "leaves a point value that names the dummy / is not defined everywhere as written": the dummy case
      kills one-point.ts 36 ConditionalExpression and LogicalOperator, under which `d = d + 1` is rewritten and the
      domain refutes `d + 1 = 0`. The undefined case is caught already by the term's definedness guard in
      `withoutQuantifier`, so the value's own definedness check is equivalent (inferred); for T025 to record.
- Docs: README (the option table's `seed` row, the rejection paragraph, the refusal list) and `docs/results.md` (the
  new reason, `solver not available` for a failed adapter and a failed disposal, the removed reason). `node
  tools/source-overlap.ts` on both: no run of 8+ words shared with the store, exit 0. `node tools/public-paths.ts` with
  the new test file intent-added: exit 0.
- Verify (without the leading `npm ci`): `ls packages/check/src/seam-failures.test.ts && npm exec -- nx run-many -t
  typecheck lint test -p check`: pass, 18 test files, 239 tests.
- 2026-12-21 -- orchestrator: the coder's choice that an invalid `samples` throws a `RangeError` at the call, removing
  the refusal reason `sample budget not a positive integer`, was put to Lars against `tracker/first-slice/spec.md`
  required test 7 ("refused"), after oracle answers from Meyer (1992) and Rosenblum (1995): a broken precondition is
  the caller's fault and a checked one is reported at the call. Lars, 2026-12-21: "1: OK" to keeping the throw; the
  spec line's "refused" is read as rejected at the call, never reported as checked by sampling.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/seam-failures.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 6 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      38ms
    Cache:             6/6 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-20 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      44ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T014 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      27ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T018 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T020 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      25ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 9 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
    Cache:             9/9 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  ```
- 2026-12-20 — orchestrator regression Verify of T044, T045 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      27ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T046 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    Run duration:      28ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      1.0s
    Cache:             0/1 hit (0%)
    Critical path:     1.0s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run npx
  npm notice run nx run check:test -- loops.test --testTimeout=1000
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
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
- 2026-12-20 — orchestrator regression Verify of T050 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/calculus/src/obligation-coverage.test.ts
  packages/check/src/obligation-coverage.test.ts
  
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
- 2026-12-20 — orchestrator regression Verify of T051 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/one-point.test.ts
  packages/check/src/options.test.ts
  packages/check/src/subrange-domains.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-20 — orchestrator regression Verify of T052 (sidecar gsd-path-verify/task-t073-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/check/src/result-shapes.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
