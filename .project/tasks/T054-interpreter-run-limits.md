---
id: T054
title: Keep the interpreter's run limits honest and its failure types exact
wave: 18
deps: [T049]
status: done
agent: build_T054
base: b5bbb467d21585473d9f059a9a36542370bf0d02
worktree: null
task_branch: null
files:
  - packages/interpreter/src
  - packages/interpreter/src/limits.test.ts
  - packages/interpreter/README.md
  - packages/interpreter/docs
  - docs/records/mutation/interpreter.md
---

# T054 — Keep the interpreter's run limits honest and its failure types exact

## Context

T025's first milestone review (2026-12-19) found in
`@nuenen/interpreter`: `Math.max(...runs)` throws at 131072 runs (finding 38, `index.ts:76`); a limited choice point
yields duplicate `step limit` runs (`:584-592`); and `maxSteps: NaN` removes the step bound while the report still says
`bounded: true`, which prohibition N4 forbids (a bounded or sampled run must never read as exhaustive, and the reverse
holds for an unbounded one). Finding 39: `Failure.kind` is a plain string, `state` and `final` name one value, and
`evaluateEach` returns a state or a bare error string. Finding 47 adds `Failure.callDepth` always 0. Lars, 2026-12-19,
"1-3: OK" on fix tasks before T025 for every correctness finding; findings 20 to 23 (the option and report shapes, the
duplicated search, `maxSteps`'s two meanings, the specification-statement fallback) are deferred to the next
milestone.

## Approach

- Validate `maxSteps` (and any other numeric option the run reads) at `run`'s entry; a value that would remove the bound
  is rejected with an error naming the option.
- Compute the longest path without spreading the runs into arguments.
- A choice point under a limit yields each `step limit` run once.
- Finding 39: `Failure.kind` is a union of the kinds the interpreter reports; one field names the failing state;
  `evaluateEach` returns a tagged result. Keep the Surface contract's error state true: a failed run reports its
  position, loop depth and call depth.
- `callDepth` may be removed or kept; if kept, the README says why it is 0 in this milestone.
- Test-first (`tddux:tddux-red`, `tddux:tddux-tpp`, `tddux:tddux-refactor`). Update the README and docs in the same
  change; run `node tools/source-overlap.ts` on every edited document. Run Nx as `npm exec -- nx`; never
  `--skip-nx-cache` or `NX_DAEMON=false`. Everything committed is public (AGENTS.md). Oracle firewall: never read, list,
  glob or search the git-ignored store.
- Append `## After the milestone review fixes` to `docs/records/mutation/interpreter.md` per the mutation record
  contract, for the Node.js config, with the lines the record's last block has: `- date: pending`, the dispatch command
  for the files `packages/interpreter/stryker.config.json` selects, the config and Nx configuration, the versions,
  `- run: pending`, `- commit: pending`, `- result: pending`, `- longest job: pending`, the shard count,
  `- score: pending`, `- killed, survived, timed out, no coverage: pending` and `- survivors: pending`. Once wave 18
  lands, the orchestrator dispatches `mutate.yml` for the four packages (Lars, 2026-12-19: "3: OK"), and T025 writes the
  block from the run; a survivor without a disposition there becomes a fix task (PLAN.md, CI evidence, step 3). Never
  run StrykerJS locally.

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

## Intent coverage

- None

## Acceptance criteria

1. (Finding 38) `packages/interpreter/src/limits.test.ts` shows an exhaustive or adversarial exploration with more than
   131072 runs reporting its longest path without throwing, a limited choice point yielding no duplicate `step limit`
   run, and `maxSteps` of `NaN`, a negative number and a fraction each rejected with an error naming `maxSteps`.
2. (N4) Every report whose runs were cut by a step limit reads `bounded: true`, and no option value lets a run go
   without a step bound.
3. (Finding 39) `Failure.kind` is a string-literal union, a failure names its state in one field, and `evaluateEach`
   returns a tagged result; the README's failure description matches the type.
4. `interpreter` passes `typecheck`, `lint` and `test`.
5. `docs/records/mutation/interpreter.md` ends with the `## After the milestone review fixes` block and its pending
   lines.

## Verify

```bash
npm ci && ls packages/interpreter/src/limits.test.ts && rg -q '^## After the milestone review fixes$' docs/records/mutation/interpreter.md && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-12-19 — created by planner (build repair after T025's first milestone review; findings 38, 39 and the
  interpreter item of finding 47)
- 2026-12-19 — revised by planner: the pending mutation record block, on Lars's ruling of 2026-12-19 ("3: OK")
- 2026-12-20 — build_T054 (coder). Measured at HEAD b5bbb46 before editing: all three parts of finding 38 still
  open (the first red below threw `RangeError: Maximum call stack size exceeded` at `index.ts:76`; the second
  returned two equal `step limit` runs; `maxSteps` of NaN, -1, 1.5 and Infinity were accepted); finding 39 open
  (`Failure.kind: string`, internal `Ended.state` renamed to `Run.final` in three places, `evaluateEach` returning
  `State | string`); `callDepth` always 0. tddux cycles, one test each, all through `npm exec -- nx test interpreter`
  or `nx typecheck interpreter`:
  - RED `limits.test.ts` "reports the longest path of an exhaustive search with more than 131072 runs" (6 choice
    points of 8 true guards, 262144 runs): RangeError at `Math.max(...)`. GREEN: `runs.reduce` with `Math.max`
    over two values. REFACTOR: none. The test takes about 2 s.
  - RED "yields one step limit run, not one per open command, at a choice point the limit cuts": AssertionError,
    two equal runs. GREEN: in the repetition, break on no open command, then check the budget, then pick, so a cut
    choice point records no choice. REFACTOR: none.
  - RED `it.each` "refuses a maxSteps of NaN / -1 / 1.5 / Infinity, ... naming the option": expected a throw.
    GREEN: a guard at `run`'s entry throwing a `RangeError` that starts `run: maxSteps`. REFACTOR: none.
  - RED `it.each` "refuses %o, which names no run to replay" for `seeds` NaN, 0, 1.5 and `seed` NaN, 1.5,
    Infinity (Approach: any other numeric option the run reads): expected a throw. GREEN: guards for `seed`
    (whole number) and `seeds` (whole number, 1 or more). REFACTOR: the three guards moved into
    `refuseInvalidNumbers` (Extract Function); 94 tests pass.
  - RED `failures.test.ts` "types a failure kind as one of the kinds the interpreter reports" (`expectTypeOf`):
    TS2344 in typecheck, `string` is not the union. GREEN: exported `FailureKind` union over an internal
    `Condition`; `violation` takes a `Condition`, `stop` a `FailureKind`. REFACTOR: the internal `Reached`/`Ended`
    field is now `final`, so a run's state has one name from execute to the report and `run` no longer renames it;
    `evaluateEach` returns `{ defined: true, values } | { defined: false, name }`; 95 tests pass.
  - `callDepth` kept: the composition spec and PLAN's error state ask for it; the README already says it is 0
    because program values have no calls yet. `Run.final` stays optional in the public type (not changed).
  - README: the step limit is checked before the choice, the numeric options' ranges and the `RangeError`,
    `FailureKind` and the `final` state of a failed run. `docs/exploring-a-derivation.md` needed no change.
    `docs/records/mutation/interpreter.md`: `## After the milestone review fixes` appended with its pending lines.
  - `node tools/source-overlap.ts`: README.md and docs/records/mutation/interpreter.md both `[OK] no run of 8+
    words shared with the store`. `nx format:check` on the five changed files: clean after `format:write` on
    index.ts and limits.test.ts.
  - Mutants: none run locally (StrykerJS not run); no `killed by T054` claim is made here.
  - Verify (without the leading `npm ci`): pass; `interpreter` typecheck, lint, test succeeded, 95 tests passed.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t054-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/interpreter/src/limits.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t054-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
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
- 2026-12-20 — orchestrator regression Verify of T017 (sidecar gsd-path-verify/task-t054-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T022 (sidecar gsd-path-verify/task-t054-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t054-verify): pass, exit 0; output tail:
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
