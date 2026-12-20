---
id: T053
title: Refuse SMT-LIB names that break quoting and bound the z3 adapter's budget
wave: 18
deps: [T049]
status: done
agent: build_T053
base: b5ba9186be30184a82b73fdbeb3b5a24aeecb626
worktree: null
task_branch: null
files:
  - packages/smt/src
  - packages/smt/src/names.test.ts
  - packages/smt/src/z3-adapter.test.ts
  - packages/smt/README.md
  - packages/smt/docs
  - docs/records/mutation/smt.md
---

# T053 — Refuse SMT-LIB names that break quoting and bound the z3 adapter's budget

## Context

T025's first milestone review (2026-12-19) and the
security audit of the milestone range (2026-12-19, gate FAIL at medium on this finding) found that `symbol` in
`packages/smt/src/index.ts:162-164` wraps a name in `|...|` without checking it, so a name holding `|` injects SMT-LIB
commands and a false obligation comes back `unsat` (finding 6, CWE-74; used at `index.ts:67`, `:203`, `:269`, `:270`).
Finding 8: a `budgetMs` of 0, which the README says sets no timeout, or one above about 24.8 days makes the watchdog
fire and stop the adapter for every later obligation (`z3-adapter.ts:59-61`, `:103-115`). Finding 36: `readModel`
reads z3's internal `div0` and `mod0` as model values, which would overwrite variables of those names
(`z3-adapter.ts:30-41`). Finding 37: `term()` prints and records sorts in one pass, and `settle` reprints until no sort
changes. Lars, 2026-12-19, "1-3: OK" on fix tasks before T025 for every correctness and security finding.

## Approach

- Validate every name where it becomes an SMT-LIB symbol, quantifier dummies included; no escaping scheme that a later
  name could break.
- Budget: follow the interface contract; the watchdog never fires for a budget of 0, and a rejected call leaves the
  adapter usable. `setTimeout` caps its delay at 2147483647 ms; the contract's upper bound leaves the 1000 ms watchdog
  margin under it.
- `readModel` keeps only the declarations the obligation declared.
- Finding 37: work out the sorts before printing, in one pass; the emitted text for every existing test stays the same.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Update the README's budget paragraph and
  name rule in the same change; run `node tools/source-overlap.ts` on every edited document. Run Nx as
  `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle
  firewall: never read, list, glob or search the git-ignored store.
- Append `## After the milestone review fixes` to `docs/records/mutation/smt.md` per the mutation record contract, for
  the Node.js config, with the lines the record's last block has: `- date: pending`, the dispatch command for the files
  `packages/smt/stryker.config.json` selects, the config and Nx configuration, the versions, `- run: pending`,
  `- commit: pending`, `- result: pending`, `- longest job: pending`, the shard count, `- score: pending`,
  `- killed, survived, timed out, no coverage: pending` and `- survivors: pending`. Once wave 18 lands, the orchestrator
  dispatches `mutate.yml` for the four packages (Lars, 2026-12-19: "3: OK"), and T025 writes the block from the run; a
  survivor without a disposition there becomes a fix task (PLAN.md, CI evidence, step 3). Never run StrykerJS locally.

## Interface contract

- CI record (PLAN.md, CI evidence): a Markdown file under `docs/records/` that the producing task creates with the facts
  it knows locally and the lines `- run: pending` and `- result: pending`. After the task lands, the orchestrator pushes
  the working branch (for `.github/workflows/check.yml`) or dispatches `.github/workflows/mutate.yml` at the landed
  commit, and the record's lines become `- run: <the run's address>`, `- commit: <the full SHA>`, `- result: success`
  or `- result: failure`, and `- longest job: <minutes>`, with each other line the task's acceptance criteria name
  quoted from the run's log or report artifact; since the rebase adoption of 2026-12-19, T025 writes those lines into
  the record. A rerun after a fix replaces a failed run's lines; a later checkpoint run appends a block of its own with
  the same lines.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the
  date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions,
  the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards,
  and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, a
  runner defect with the upstream issue number, or removed with its code by a named task). A no-coverage mutant counts
  as a survivor. In `docs/records/mutation/tooling.md` each survivor line of a block after T034's reads
  `  - survivor: <file> <mutator> at <line>:<column>: <disposition>`, or with ` (<n> mutants)` after the column for a
  group at one position, and its disposition starts with `killed by T<id>`, `equivalent`, `runner defect` or
  `removed by T<id>`. A Browser Mode config's block carries the line
  `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until
  the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its
  initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6:
  the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
- `@nuenen/smt` `toSmtLib(obligation)` throws a `TypeError` naming the name when a variable, constant, `entry` or
  quantifier dummy name in the obligation contains `|` or `\`, and emits every other name as before.
- `createZ3Adapter().decide(smtLib, budgetMs)`: `budgetMs` 0 means no time limit and no watchdog; a whole number from 1
  to 2147482647 sets z3's timeout and a watchdog at the budget plus 1000 ms; any other value (negative, fractional,
  NaN, above 2147482647) rejects the returned promise with a `RangeError` naming `budgetMs` and leaves the adapter
  usable for later calls. `@nuenen/check` accepts the same `budgetMs` values and rejects `check()` with a `RangeError`
  naming `budgetMs` for any other, before loading the solver.

## Intent coverage

- None

## Acceptance criteria

1. (Finding 6) `packages/smt/src/names.test.ts` shows `toSmtLib` throwing a `TypeError` naming the name for a variable,
   a constant and a quantifier dummy containing `|`, and one containing `\`, and the security audit's injection probe (a
   name that closes the quoted symbol and asserts `false`) never reaching z3.
2. (Finding 8) `packages/smt/src/z3-adapter.test.ts` shows a budget of 0 deciding an easy obligation with no watchdog
   stop, each invalid budget the contract lists rejecting with a `RangeError` naming `budgetMs`, and a valid call after
   a rejected one still answered.
3. (Finding 36) A test shows a program variable named `div0` or `mod0` keeping its own model value.
4. (Finding 37) Sorts are worked out before printing, with no reprint loop; every existing emitter test passes
   unchanged.
5. `smt` passes `typecheck`, `lint` and `test`; the README states the name rule and the budget range.
6. `docs/records/mutation/smt.md` ends with the `## After the milestone review fixes` block and its pending lines.

## Verify

```bash
npm ci && ls packages/smt/src/names.test.ts && rg -q '^## After the milestone review fixes$' docs/records/mutation/smt.md && npm exec -- nx run-many -t typecheck lint test -p smt
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review and the security audit; findings
  6, 8 (adapter side), 36, 37)
- 2026-12-19 — revised by planner: the pending mutation record block, on Lars's ruling of 2026-12-19 ("3: OK")
- 2026-12-20 — build_T053 (coder). Measured at HEAD b5ba918 first: all four findings still open (`symbol` wrapped any
  name in `|...|`; `withWatchdog` armed for a budget of 0; a z3 probe of `(declare-const |div0| Int)` with an unguarded
  `div` by a `y` of 0 listed z3's own `div0`/`mod0` (arity 2) after the constants, and `readModel` read them as
  `false`; `settle` reprinted until no sort changed).
  - tddux cycles (names.test.ts): RED "refuses a variable whose name holds |, naming the name" (AssertionError, did
    not throw) -> GREEN: `symbol` throws a `TypeError` naming the name for `|` or `\`, the one place every variable,
    constant and quantifier dummy becomes an SMT-LIB symbol -> REFACTOR none. PIN: constant with `|`, quantifier dummy
    with `|`, variable with `\`, `entry` of a name with `|` (the existing entry `TypeError`, which names it), the audit's
    injection probe (`x| Int)\n(assert false)\n(declare-const |y` throws, so no text for z3 exists), and a name with
    other punctuation and spaces emitted as before.
  - Finding 37 (refactor, existing tests as the pin): `sortsOf` works out every free name's sort in one walk before
    `term` prints; an equality between two names of unknown sort joins them into one group (union-find), so a sort
    learnt later reaches both; `settle`, `knownSorts` and the reprint loop are gone. `emit.test.ts` and
    `definedness.test.ts` unchanged and passing. The old StringLiteral disable on the quot/rem divisor went with the
    code it covered; a `Stryker disable ConditionalExpression,LogicalOperator` range covers `join`'s name check, which
    holds whenever `join` is called (both sides have no sort only when both are free names).
  - tddux cycles (z3-adapter.test.ts): RED "rejects a budget of -1/1.5/NaN/Infinity/2147482648 with a RangeError naming
    budgetMs" (resolved, or z3's own Error) -> GREEN: `decide` rejects before queueing, with
    `largestBudgetMs = 2 ** 31 - 1 - watchdogMarginMs` -> REFACTOR none. PIN "answers a decision with the largest budget,
    2147482647, after rejecting a budget". RED "decides with a budget of 0 and sets no watchdog" (setTimeout delays
    included 1000), with a budget-2000 control that showed 3000 -> GREEN: budget 0 awaits `solver.check()` with no
    watchdog -> REFACTOR none; the two were merged into one test to save a z3 instance (below). The watchdog test, which
    relied on a budget of 0, now sets a test-only flag in the existing `z3-solver` mock whose Solver subclass drops the
    `timeout` parameter, so real z3 runs on past a budget of 100 and the watchdog stops it (asserted reason
    `watchdog`, not `timeout`). RED "keeps the model values of variables named div0 and mod0" (model had `div0: false`,
    `mod0: false`; a first version through `toSmtLib` was a false green, since the definedness guard keeps z3 from
    needing its own functions, so the test sends raw SMT-LIB) -> GREEN: `readModel` keeps arity-0 declarations only ->
    REFACTOR none.
  - Measured: with 20 z3 instances in `z3-adapter.test.ts` the last test failed with `WebAssembly.Memory(): could not
    allocate memory`; merged to 18 instances, 4 real full runs and 8 real runs of the file alone passed (Nx replays
    excluded by varying the arguments). One Verify run had vitest still running after about 4 minutes while lint and
    typecheck ran beside it; stopped by hand, it did not recur in 10 later runs. Inferred: the known
    process hang after the watchdog stops z3 mid-check (the test file's own note, about one run in ten), not new.
  - Docs: README states the name rule, the `budgetMs` range (0 no limit and no watchdog; 1 to 2147482647; otherwise a
    `RangeError` naming `budgetMs`, adapter still usable) and that the model holds only declared names.
    `docs/records/mutation/smt.md` ends with `## After the milestone review fixes` and its pending lines.
    `node tools/source-overlap.ts`: README `[OK]`, record `[OK]`. No mutant is claimed killed by T053.
  - Verify (without `npm ci`): pass, exit 0; `smt:test` ran (76 passed), `typecheck` and `lint` replayed cache entries
    of an earlier run on the same inputs, which passed.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      25ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-20 — orchestrator regression Verify of T011 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      26ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T021 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      25ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T040 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m9 tasks: 9 succeeded, 7 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      2.1s
    Cache:             7/9 hit (78%)
    Critical path:     2.1s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T041 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      42ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T043 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      40ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t053-verify): pass, exit 0; output tail:
  ```
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  
  [7m[1m[33m NX [39m[22m[27m  [33mNx detected a flaky task[39m
  
    smt:test
  
  Flaky tasks can disrupt your CI pipeline. Automatically retry them with Nx Cloud. Learn more at https://nx.dev/ci/features/flaky-tasks
  
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
