---
id: T069
title: Bring the interpreter's mutation shard inside its 15-minute job
wave: 19
deps: [T022, T068]
status: done
agent: build_T069
base: b50112c40c68b7b3cab134cdb5bd7ce3b086d01a
worktree: null
task_branch: null
files:
  - packages/interpreter/stryker.config.json
  - packages/interpreter/src/limits.test.ts
---

# T069 — Bring the interpreter's mutation shard inside its 15-minute job

## Context

After T068 landed, the orchestrator dispatched `mutate.yml` for `packages/interpreter/src/index.ts` at 5c6d976. Run
50638103783 (`gh run view 50638103783 --repo nuenenjs/nuenen --log`) passed StrykerJS's initial test run and scored the
shard: 556 mutants, 452 killed, 93 timed out, 9 survived, 2 without coverage, score 98.02%, "Done in 14 minutes and 22
seconds"; the job was then cancelled by its `timeout-minutes: 15` (`.github/workflows/mutate.yml`), so no record could
be filled. AGENTS.md: "CI jobs that run for more than 15 minutes should be sharded/binned/chunked". The 93 timed-out
mutants take most of that time: StrykerJS waits about netTime * timeoutFactor (default 1.5) + timeoutMS (default 5000)
for each, and T054's limits test (262144 runs, about 2 s in a normal run) covers most of `index.ts`, so each timed-out
mutant costs several seconds (Claude's inference, not measured). `packages/interpreter/stryker.config.json` sets no
`timeoutMS`, `timeoutFactor` or `concurrency` today. Lars, 2026-12-20: "1: OK" on the recommendation: "one more task in
the same plan repair style, before T025. It sets `timeoutMS` (or `timeoutFactor`) in
`packages/interpreter/stryker.config.json`, or makes the large-search test's mutants end sooner. The target is a shard
inside 15 minutes with room to spare. It reruns `mutate.yml` for `packages/interpreter/src/index.ts`, and T025 records
that run."

## Approach

- Set `timeoutMS` and/or `timeoutFactor` in `packages/interpreter/stryker.config.json` (StrykerJS 10.1.1; the
  `$schema` the file names lists both) so a timed-out mutant ends sooner. Aim for a shard of about 10 minutes or less:
  93 timed-out mutants at the defaults cost several minutes, and the killed ones stay as they are. Too low a value turns
  slow but correct runs into false timeouts, which still count as detected, so err toward ending sooner but keep the
  value above the longest covering test's instrumented time; say in the Log how you chose it. This reverses T022's
  "no `timeoutMS`" note on purpose.
- Optionally, in addition, make T054's large-search test in `packages/interpreter/src/limits.test.ts` cheaper under
  mutation, but only within T068's and T054's contracts: it still explores more than 131072 runs, keeps its assertions
  on the run count and the longest path, and keeps T068's explicit timeout. Change no other test and no production code.
- Keep timed-out mutants counted as detected (StrykerJS's default); lower no threshold, add no `ignorers`,
  `ignoreStatic` or exclusion, and leave `mutate` as it is. Never change `.github/workflows/mutate.yml` or its
  `timeout-minutes` (a workflow change needs its own code and security reviews).
- The coder never runs StrykerJS locally (AGENTS.md: heavy runs go to CI). After this task lands, the orchestrator
  dispatches `mutate.yml` for `packages/interpreter/src/index.ts`, and T025 fills `docs/records/mutation/interpreter.md`
  from that run. If that run still takes more than about 12 minutes, the orchestrator reports to Lars rather than
  raising the job limit.
- Run Nx as `npm exec -- nx`; never `--skip-nx-cache` or `NX_DAEMON=false`. Run `nx format:check` on the changed files.
  Everything committed is public (AGENTS.md). Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `packages/interpreter/stryker.config.json` sets `timeoutMS` or `timeoutFactor` (or both) to a value below
   StrykerJS's default, and the Log says how the value was chosen against the 15-minute job.
2. The config keeps its `mutate` patterns, sets no threshold lower than before, and adds no ignorer or exclusion;
   timed-out mutants still count as detected.
3. If `limits.test.ts` changed, the large-search test still explores more than 131072 runs, keeps its assertions on the
   run count and the longest path, and keeps T068's explicit timeout.
4. `.github/workflows/mutate.yml` is unchanged, and `interpreter` passes `typecheck`, `lint` and `test`.

## Verify

```bash
rg -q '"timeout(MS|Factor)"' packages/interpreter/stryker.config.json && rg -q 'more than 131072 runs' packages/interpreter/src/limits.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
```

Heavy: no

## Log

- 2026-12-20 — created by planner (fourth build repair, recovery base 7888700; Lars, 2026-12-20: "1: OK")
- 2026-12-20 — build_T069: set `"timeoutFactor": 1` and `"timeoutMS": 2000` in `packages/interpreter/stryker.config.json`
  (defaults 1.5 and 5000); `mutate`, reporters and thresholds unchanged, no ignorer or exclusion. `limits.test.ts`
  unchanged. No test added, so no tddux cycle: the change is configuration that only a CI StrykerJS run exercises.
- How the value was chosen. Source: the stryker-mutator/stryker-js clone at tag v10.1.1 (installed version, measured):
  `packages/api/schema/stryker-core.json` documents both options, and
  `packages/core/src/mutants/mutant-test-planner.ts` computes a mutant's timeout as
  `timeoutFactor * netTime + timeoutMS + timeOverheadMS`, where netTime sums the mutant's covering tests' times from the
  initial run. Run 50638103783's log (measured): initial run of 95 tests, net 12250 ms, overhead 1342 ms, 4 runner
  processes, done in 14 min 22 s. Inferred, not measured: the 262144-run limits test is most of that 12.25 s (say about
  11 s), so a timed-out mutant covering it waited about 1.5 * 11 + 5 + 1.3 = 23 s; 93 such mutants over 4 runners are
  about 9 min of the 14.4. With factor 1 and 2000 ms that becomes about 14.3 s each, about 5.5 min, so the shard should
  land near 11 min. Factor 1 keeps every timeout above the covering tests' own instrumented time (netTime plus 2 s plus
  the measured overhead, about 30% margin on 11 s for CPU contention between the 4 runners); a factor below 1 would turn
  correct but slow runs into timeouts and was rejected. Lowering timeoutMS further saves only about 0.25 s per timed-out
  mutant per runner. Smaller option not taken: cutting the large test's run count (for example 3 ** 11 = 177147 runs)
  would cut its cost by about a third but narrows its margin over 131072 and changes its longest-path value; left for a later
  task if the rerun exceeds about 12 min.
- Verify (without `npm ci`): both `rg` checks pass; `nx run-many -t typecheck lint test -p interpreter` 3 of 3 succeeded,
  exit 0. `nx format:check --files=packages/interpreter/stryker.config.json` exit 0. `git diff --quiet --
  .github/workflows/mutate.yml` exit 0 (unchanged). StrykerJS not run (CI only). `node tools/public-paths.ts` exit 0;
  `node tools/source-overlap.ts` on this task file: no run of 8+ words shared with the store.
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-20 — orchestrator regression Verify of T017 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T022 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t069-verify): fail, exit 1; output tail:
  ```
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
  
  [7m[1m[31m NX [39m[22m[27m  [31m3 tasks: 2 succeeded, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m smt:test
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/9346451252079466657[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-20 — orchestrator regression Verify of T054 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/interpreter/src/limits.test.ts
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      44ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
  ```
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-20 — orchestrator regression Verify of T017 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T022 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t069-verify): fail, exit 1; output tail:
  ```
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
  
  [7m[1m[31m NX [39m[22m[27m  [31m3 tasks: 2 succeeded, 2 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m smt:test
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/9346451252079466657[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-20 — orchestrator regression Verify of T054 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator Verify (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T017 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T022 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
  npm notice run nx run-many -t typecheck lint test -p interpreter
  ```
- 2026-12-20 — orchestrator regression Verify of T048, T049 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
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
- 2026-12-20 — orchestrator regression Verify of T054 (sidecar gsd-path-verify/task-t069-verify): pass, exit 0; output tail:
  ```
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  packages/interpreter/src/limits.test.ts
  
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
