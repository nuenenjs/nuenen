---
id: T074
title: Make the interpreter read only own names, refuse an unknown strategy, fail loudly on a bad pick and pin its survivors
wave: 20
deps: [T069]
status: done
agent: build_T074
base: 14fa620d6db2d64ad0faacaa6e074fefc0e0587a
worktree: null
task_branch: null
files:
  - packages/interpreter/src
  - packages/interpreter/src/prototype-names.test.ts
  - packages/interpreter/README.md
  - packages/interpreter/docs
---

# T074 — Make the interpreter read only own names, refuse an unknown strategy, fail loudly on a bad pick and pin its survivors

## Context

T025's second milestone review (2026-12-20, over e564abb...44c707a) left four `interpreter` findings open; the code at
the recovery base 1c2a070 is unchanged since. Finding 72 (minor): states and declarations are plain objects indexed by
name (`packages/interpreter/src/index.ts`, `startState` around lines 175 and 193, the local block's `shadowed` lookup
around line 562), so a name such as `toString` or `valueOf` reads an `Object.prototype` member. Re-run at 1c2a070: a
postcondition naming the logical constant `toString`, with no equation and no caller value, does not refuse the run by
name as INTENT's E22 and E23 rule for a constant with no value; the run fails with "the postcondition is not defined
in this state". Finding 80 (minor): `run` reads any `strategy` it does not know as the uniform one (re-run at 1c2a070:
`strategy: 'bogus'` runs and reports `strategy: 'bogus'`), though the numeric options are checked. Finding 76 (minor):
the alternative detects "no guard holds" by indexing an empty array, and the repetition turns an out-of-range pick
into a clean termination (`chosen === undefined` then `break`, around line 631), so a faulty pick would pass as a
terminated run. Finding 51 (minor): 3 mutants of `mutate.yml` run 50658379886 have no killing test
(`docs/records/mutation/interpreter.md`, in the parked record T025 re-applies): `seeds: 1` is never run, so a mutant
that refuses it survives (line 146, column 46), and no test ends a loop with no open guard exactly when the step
budget is spent, where the mutant reports a step limit (line 620). Lars, 2026-12-20, "1: OK".

## Approach

- Finding 72: read every name as an own property of the state or declarations it is looked up in, everywhere the
  interpreter indexes one by a name (null-prototype records or `Object.hasOwn`, as the surrounding code suits).
- Finding 80: validate `strategy` with the numeric options and throw for a value `RunOptions` does not list.
- Finding 76: test for "no guard holds" by the open commands' count, and treat a pick outside the open commands as a
  defect that throws, in both the alternative and the repetition; no run may end as terminated because of a bad pick.
  Do not export internals only to test this.
  The parked record calls the mutants at line 631 equivalent; this change replaces that code, and T025 records the new
  run.
- Finding 51: a test kills each survivor, or T025 records an equivalence with its reason; never exclude code from
  `mutate`, add a disable comment or lower a threshold.
- Keep `limits.test.ts`'s `timeout` and its "more than 131072 runs" test as they are (T068's and T069's Verify read
  them) and keep `packages/interpreter/stryker.config.json` unchanged. Update the README and docs where they describe
  strategies or a refused run.
- Test-first with `tddux:tddux-red` (it hands over to `tddux:tddux-green` and `tddux:tddux-refactor`); start findings
  72 and 80 from the probes above as failing tests. Never run StrykerJS, `test-browser` or `npm run check` locally:
  the orchestrator dispatches `mutate.yml` after this wave's fix tasks land and T025 records the run. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. (Finding 72) `packages/interpreter/src/prototype-names.test.ts` shows a logical constant named `toString` with no
   equation and no caller value refusing the run with an error naming it, and variables and local names such as
   `toString`, `valueOf` and `constructor` read and written as ordinary names.
2. (Finding 80) A test shows `run` throwing for a `strategy` that `RunOptions` does not list, before any run.
3. (Finding 76) The alternative and the repetition decide "no guard holds" from the open commands' count, and neither
   turns a pick outside the open commands into a terminated run: it throws. A test shows an alternative with no open
   guard still aborting, and a repetition with no open guard still terminating. No public input reaches a bad pick, so
   the Log says whether the throw has a test through an existing seam or is unreachable, for T025's mutation record.
4. (Finding 51) Tests run `seeds: 1` under `many seeds` and end a loop with no open guard exactly when the step budget
   is spent, reporting it terminated.
5. `interpreter` passes `typecheck`, `lint` and `test`.

## Verify

```bash
npm ci && ls packages/interpreter/src/prototype-names.test.ts && rg -q 'more than 131072 runs' packages/interpreter/src/limits.test.ts && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fifth build repair at recovery base 1c2a070; findings 51, 72, 76, 80 of T025's
  second milestone review)
- 2026-12-20 — build_T074 (coder). Measured at HEAD 14fa620 before any product edit, as the first runs of the new
  tests: finding 72 holds (a constant `toString` with no equation and no caller value did not throw; a local block
  declaring `toString` and `valueOf` with no outer variable of that name left `toString: [Function toString]` and
  `valueOf: [Function valueOf]` in the final state, since `shadowed = state[name]` read the inherited member); finding
  80 holds (`strategy: 'bogus'` did not throw); findings 76 and 51 match the code at lines 620 to 633 and 146. The
  record's line numbers for the run's sources equal HEAD's for lines 146 and 620.
- Cycle log (Vitest through `npm exec -- nx test interpreter -- <file> -t <name>`):
  - 1 | prototype-names: refuses to start, naming it, for a logical constant toString ... | red: `Tests  1 failed (1)` /
    `AssertionError: expected [Function] to throw an error` | green: condition edit (`startState` reads constants
    through a new `ownValue`, an `Object.hasOwn` read) | refactor: none
  - test-after | prototype-names: reads and writes variables named toString, valueOf and constructor as ordinary names
    | pins existing behaviour (calculus's `evaluate` already reads own names; spread and `Object.fromEntries` write
    own properties)
  - 2 | prototype-names: drops a local name such as toString or valueOf at the end of its block when no outer variable
    has that name | red: `Tests  1 failed | 2 skipped (3)` / `AssertionError: expected [ { seed: 1, …(3) } ] to deeply
    equal [ { seed: 1, …(3) } ]` | green: condition edit (`shadowed = ownValue(state, name)`) | refactor: none
  - 3 | strategies: a strategy RunOptions does not list is refused before any run, naming the option | red:
    `Tests  1 failed | 10 skipped (11)` / `AssertionError: expected [Function] to throw an error` | green: error path
    (a `strategies` list checked first in the options check, `RangeError`) | refactor: Rename Function
    (`refuseInvalidNumbers` to `refuseInvalidOptions`, its comment widened)
  - test-after | run: ends a loop with no open guard as terminated when the steps reach the limit at that moment |
    kills the two line-620 survivors (ConditionalExpression and BlockStatement): either mutant skips the `break`, so
    the budget check at steps 3 of 3 reports `step limit` where the test expects `terminated`
  - test-after | strategies: runs once for a count of one seed | kills the 146:46 EqualityOperator survivor: `seeds <=
    1` throws a `RangeError` for `seeds: 1`, which the test runs
- Finding 76, applied on a green bar with the suite run after: the alternative now aborts on `open.length === 0`
  before it picks, the repetition already breaks on `open.length === 0` before its budget check, and both take their
  command through a new `pickOpen`, which throws for an index outside the open commands. The `chosen === undefined`
  break at old line 631 is gone. The throw is unreachable from public input: `seededPick` returns
  `Math.floor(unit * count)` with `unit` in [0, 1), and `scriptedPick` returns 0 or a script entry that `nextScript`
  built as `chosen + 1 < count` for the same choice point of a deterministic replay; no seam reaches it without
  exporting internals, so it has no test and its mutants are for T025's record (inferred from the code, not run).
  The existing failures test "aborts an alternative in which no guard holds" and the run test above show the
  alternative still aborting and the repetition still terminating.
- Docs: README states the refused `strategy` and that names such as `toString` are ordinary;
  `node tools/source-overlap.ts packages/interpreter/README.md`: `[OK] no run of 8+ words shared with the store`.
  `docs/exploring-a-derivation.md` needed no change (it describes no refused option).
- Verify (without `npm ci`): `ls` and `rg -q` pass; `nx run-many -t typecheck lint test -p interpreter` succeeded,
  9 test files, 101 tests passed. `node tools/public-paths.ts` with the new test file intent-added: exit 0.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/interpreter/src/prototype-names.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      47ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-20 — orchestrator regression Verify of T017 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T022 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
    Run duration:      31ms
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
- 2026-12-20 — orchestrator regression Verify of T054 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/interpreter/src/limits.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      33ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T068 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      41ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T069 (sidecar gsd-path-verify/task-t074-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      43ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
