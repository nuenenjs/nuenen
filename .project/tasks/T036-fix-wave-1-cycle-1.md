---
id: T036
title: Fix wave 1 cycle 1 review findings in T004, T032
wave: 9
deps: [T004, T032, T037]
supersedes: [T031]
status: done
agent: build_T036
base: 3fd382749644440fd3b639be1cbfe79a28b36e6c
worktree: null
task_branch: null
files:
  - docs/records/mutation/calculus.md
  - packages/calculus/stryker.browser.config.json
---

# T036 — Fix wave 1 cycle 1 review findings in T004, T032

## Context

Repair task created from the wave 1 cycle 1 review of T004, T032.
The failed criteria and every reviewer observation are recorded verbatim under Review findings.
The source task contracts are unchanged; read them and .project/intent/INTENT.md before editing.

## Approach

- Fix only what the Review findings name, inside the listed files; do not change the source
  tasks' acceptance criteria or interface contracts.
- Re-run the source tasks' Verify commands after the fix and record the result in the Log.
- Plan repair at recovery base 98247d4 (Lars, 2026-12-01: "1: OK"): the findings need only two files, the Vitest
  runner's `related` option set to false in `packages/calculus/stryker.browser.config.json` and a new rerun block in
  `docs/records/mutation/calculus.md`, so `files` lists those two. The new block reads `pending` until the
  orchestrator fills it, so this task supersedes T031, whose Verify forbids `pending` anywhere in the record. T037
  lands first and retires T002's stale Verify, which would otherwise run here because T002 declares the
  `packages/calculus` folder.
- The orchestrator dispatches `mutate.yml` with `configuration=browser` only at the landed commit; append no Node.js
  rerun block. When the orchestrator fills the new block, it writes each survivor the rerun reports in the record's
  existing shape, `  - survivor: <mutant>: <disposition>`, the disposition starting with `killed by`, `equivalent` or
  `runner defect`; this task's Verify checks every survivor line at landing, and T025's Verify checks them again
  after the fill.
- Head the new block `## Browser Mode config, rerun after T036`, following the record's `## Browser Mode config,
  rerun after T032` heading. Its `- chromium-only test:` line lands as `- chromium-only test: pending`, and the
  orchestrator replaces it with the passed line of AC2. The Verify accepts only those two forms, because it also runs
  again at later landings that touch the record (T019), after the fill.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.
2. (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every survivor of both reruns has a disposition.
3. Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
4. `packages/calculus/stryker.browser.config.json` sets the Vitest runner's `related` option to false (the `related`
   key inside the `vitest` object), and the record gains a new Browser Mode block, its third, headed
   `## Browser Mode config, rerun after T036`, whose `- chromium-only test:` line reads `pending` at landing and the
   passed line of AC2 once the orchestrator fills it. Only `configuration=browser` is dispatched at this task's landed commit: this task changes only the browser
   config, so for AC2 the Node.js config's rerun block stays T032's "Node.js config, rerun after T032", and "both
   reruns" in AC2 means that block and this task's browser block.
6. Every `  - survivor:` line in the record, those of this task's browser rerun included, reads
   `  - survivor: <mutant>: <disposition>`, the disposition starting with `killed by`, `equivalent` or `runner defect`
   as the mutation record contract lists them.
5. Supersedes T031. The new block lands reading `pending`, as the mutation record contract requires, which T031's
   Verify (no `pending` anywhere in the record) cannot pass. The replacement keeps what T031 proved: the record still
   names runs 46517044842 and 46517052032 and the score 14.29, and `docs/records/ci/first-run.md` still names 731e23d
   and b382d50.

## Verify

```bash
set -e
(
ls packages/calculus/stryker.config.json packages/calculus/stryker.browser.config.json docs/records/mutation/calculus.md && rg -q '^- browser launch: ' docs/records/mutation/calculus.md && rg -q 'stryker\.browser\.config\.json' packages/calculus/project.json && rg -q '"@stryker-mutator/vitest-runner": "10\.1\.1"' package.json && npm ci && npm exec -- nx show project calculus --json | rg -q '"mutate"'
)
(
ls packages/calculus/src/chromium-only.test.ts packages/calculus/src/builders.test.ts && rg -q 'chromium-only\.test\.ts' packages/calculus/vitest.node.config.ts && rg -q '^- chromium-only test: ' docs/records/mutation/calculus.md && rg -q 'https:[/][/]github\.com/nuenenjs/nuenen/actions/runs/46517052032' docs/records/mutation/calculus.md && rg -q 'https:[/][/]github\.com/nuenenjs/nuenen/actions/runs/46517044842' docs/records/mutation/calculus.md && rg -q '889a767710b3ff8b13545b343e228e3d301a2e09' docs/records/mutation/calculus.md && test "$(rg -c '^- longest job: .*[0-9]+(\.[0-9]+)? minutes?$' docs/records/mutation/calculus.md)" -ge 2 && test "$(rg -c '^  - survivor: ' docs/records/mutation/calculus.md)" -ge 12 && rg -q 'counts when its initial test run passes with a test that passes only in Chromium' docs/records/mutation/calculus.md && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus && npm exec -- nx format:check --all
)
(
node -e 'const c = JSON.parse(require("fs").readFileSync("packages/calculus/stryker.browser.config.json", "utf8")); if (!c.vitest || c.vitest.related !== false) { process.exit(1); }' && test "$(rg -c '^  - survivor: ' docs/records/mutation/calculus.md)" -eq "$(rg -c '^  - survivor: [^:]+: (killed by|equivalent|runner defect)' docs/records/mutation/calculus.md)" && rg -q '^## Browser Mode config, rerun after T036$' docs/records/mutation/calculus.md && rg -q '^- chromium-only test: (pending|packages/calculus/src/chromium-only\.test\.ts passed in the initial test run)$' docs/records/mutation/calculus.md && rg -q '46517044842' docs/records/mutation/calculus.md && rg -q '46517052032' docs/records/mutation/calculus.md && rg -q '14\.29' docs/records/mutation/calculus.md && rg -q '731e23d' docs/records/ci/first-run.md && rg -q 'b382d50' docs/records/ci/first-run.md
)
```

Heavy: no

## Review findings

### sc10
Criterion: Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.
- Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: the browser-config rerun 46603004893 (`docs/records/mutation/calculus.md`, "Browser Mode config, rerun after T032") ran 10 tests in its initial test run, the Node.js count, and records `- chromium-only test: not in the initial test run` and `- counts for SC10: no`; the earlier run 46517052032 also does not count. The last-checkpoint runs belong to T019 to T024 in later waves. E14 and N13 dismissed. fix: as T032's finding: put `chromium-only.test.ts` into StrykerJS's initial test run for the browser config (runner `related: false` in `packages/calculus/stryker.browser.config.json`, or import `./index.ts` from the test), redispatch `mutate.yml` with `configuration=browser`, and record the contracted `- chromium-only test:` line only after the log shows the larger test count.

### t032_ac4
Criterion: (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every survivor of both reruns has a disposition.
- (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every survivor of both reruns has a disposition. — found: `docs/records/mutation/calculus.md`, block "Browser Mode config, rerun after T032" (run 46603004893): `- chromium-only test: not in the initial test run. The run reports 10 tests, the Node.js config's count; the Vitest runner's related option defaults to true ... so only test files importing src/index.ts ran, and the Chromium-only test imports nothing from it` and `- counts for SC10: no`. `stryker.browser.config.json` at c6a5b08 sets only `configFile`, and `chromium-only.test.ts` imports only `vitest`. fix: make the Chromium-only test enter StrykerJS's initial test run, then redispatch `mutate.yml` with `configuration=browser` for `packages/calculus/src/index.ts` and fill the line. Either set the Vitest runner's `related` option to false in `packages/calculus/stryker.browser.config.json` (`"vitest": { "configFile": "vitest.browser.config.ts", "related": false }`; confirm the option name in StrykerJS's vitest-runner at tag v10.1.1), or have `chromium-only.test.ts` import from `./index.ts` so the runner counts it as related to the mutated file. Then confirm in the run's log that the initial test run's test count exceeds 10 (the Node.js count) before writing `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`.

### t032_interface_contract
Criterion: Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the browser rerun block's line reads `- chromium-only test: not in the initial test run ...` (`docs/records/mutation/calculus.md`, "Browser Mode config, rerun after T032"), the shape the contract does not allow once the run is read. fix: same as the acceptance finding above: get the Chromium-only test into the browser config's initial test run, redispatch, and write the contracted line.

## Log

- 2026-12-01 — created by dispatch_driver.py fix-tasks from wave 1 cycle 1
- 2026-12-01 — build_T036: read the coder role, this task, the generated intent view, T032, AGENTS.md and
  `docs/records/mutation/calculus.md`. Runner source read from the local clone `stryker-mutator/stryker-js` at tag
  `v10.1.1` with `git show`: `packages/vitest-runner/schema/vitest-runner-options.json` declares `vitest.related`, a
  boolean defaulting to true ("related mode" to narrow the tests run); `packages/vitest-runner/src/vitest-test-runner.ts`
  sets Vitest's `related` to the mutated files only when `vitest.related` is true and otherwise leaves it undefined, so
  the dry run (the initial test run) then runs every test file the Vitest config includes.
- 2026-12-01 — build_T036: changed `packages/calculus/stryker.browser.config.json` (`"related": false` beside
  `configFile`), and appended to `docs/records/mutation/calculus.md` the block "Browser Mode config, rerun after T036"
  with every run field, `- chromium-only test:` and `- counts for SC10:` pending; earlier blocks unchanged. No
  `mutate.yml` change and no dispatch: the orchestrator dispatches `configuration=browser` at the landed commit and
  fills the block once the log shows an initial test run with more than 10 tests.
- 2026-12-01 — build_T036: Verify run from the worktree root in Git Bash with `NX_ISOLATE_PLUGINS=false`: exit 0
  (both `npm ci` runs, `nx run-many -t typecheck lint test -p calculus` 3 of 3 succeeded, `nx format:check --all`
  clean). `node tools/public-paths.ts` exits 1 only on this task file's frontmatter `worktree:` line, which the
  orchestrator owns.
- 2026-12-01 — orchestrator Verify (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      32ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-01 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t036-verify
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-01 — orchestrator regression Verify of T002 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1; output tail:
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
- 2026-12-01 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 705.6128
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 2 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      8.4s
    Cache:             2/6 hit (33%)
    Critical path:     8.2s (1 task)
    Recoverable time:  58ms (1% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-01 — orchestrator regression Verify of T028 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-01 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-01 — orchestrator regression Verify of T031 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1
- 2026-12-01 — orchestrator regression Verify of T033 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling --output-style=static
  ```
- 2026-12-01 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1; output tail:
  ```
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  node:internal/modules/cjs/loader:1607
    throw err;
    ^
  
  Error: Cannot find module '<home under a mangled D: path>/.claude/skills/lars-create-verification/scripts/check-skill.ts'
      at Module._resolveFilename (node:internal/modules/cjs/loader:1603:15)
      at wrapResolveFilename (node:internal/modules/cjs/loader:1145:27)
      at defaultResolveImplForCJSLoading (node:internal/modules/cjs/loader:1169:10)
      at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1196:12)
      at Module._load (node:internal/modules/cjs/loader:1370:5)
      at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
      at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:171:5)
      at node:internal/main/run_main_module:33:47 {
    code: 'MODULE_NOT_FOUND',
    requireStack: []
  }
  
  Node.js v26.13.1
  ```
- 2026-12-01 — orchestrator Verify (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      39ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-01 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t036-verify
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-01 — orchestrator regression Verify of T002 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      45ms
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
- 2026-12-01 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1; output tail:
  ```
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 1050.1719
    Run duration:      820ms
    Cache:             3/5 hit (60%)
    Critical path:     510ms (1 task)
    Recoverable time:  1ms (0% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  
  [7m[1m[31m NX [39m[22m[27m  [31m6 tasks: 5 succeeded, 3 cached, 1 failed[39m
  
  
  [31m✖[39m [2mnx run[22m tooling:public-paths
  [2m  full log: ~/.nx/1456d1a78ccea9ad/cache/terminalOutputs/13059008146365217103[22m
  
  [2mRe-run with --output-style=static to inline logs.[22m
  ```
- 2026-12-01 — orchestrator regression Verify of T028 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-01 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-01 — orchestrator regression Verify of T031 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1
- 2026-12-01 — orchestrator regression Verify of T033 (sidecar gsd-path-verify/task-t036-verify): fail, exit 1
- 2026-12-01 — orchestrator regression Verify of T035 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  [OK] required-commands
  [OK] doctor-map-fresh
  [OK] doctor-ports
  [OK] ports-os-assigned
  [OK] proctree-import
  [OK] up-launcher
  [OK] fingerprint-copy
  [OK] proctree-copy
  [OK] scripts-package
  [OK] scripts-tsconfig
  [OK] script-paths
  [OK] readme-sections
  [OK] feature-index
  [OK] full-sweep
  [OK] feature:run-test-file.md
  [OK] feature:runner-page.md
  [OK] links
  [OK] proven-manifest
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-01 — orchestrator: landing blocked by regression Verifies, not by T036's own Verify (pass). T002's Verify
  is stale since T005 moved the target list to `check:targets`; T031's forbids `pending` in the mutation record that
  the record contract asks for; T033 and T035 need opposite Git Bash path conversion (`MSYS2_ARG_CONV_EXCL='https:'`
  satisfies both); T005 failed on `tooling:public-paths` reading GSD Path's raw working files (fixed in the
  orchestrator's public-paths change). The first finish ran with `MSYS_NO_PATHCONV=1`, so its T035 output above holds
  a mangled path, redacted here. Rejected diff: `packages/calculus/stryker.browser.config.json` only, `git diff`
  blob 58ba24f6513611c529cd138e4ea4cac6b6b554ff, reverted. Lars approved a plan build-repair ("1: OK") for T002's
  stale Verify and T036's declared files; T036 returns to pending for it.
- 2026-12-04 — build_T036 (second dispatch, base 3fd3827): reused the first attempt's reading of the vitest-runner
  source at tag v10.1.1 (entry above; `node_modules` not read). Set `"related": false` beside `configFile` in
  `packages/calculus/stryker.browser.config.json`, and appended to `docs/records/mutation/calculus.md` the block
  `## Browser Mode config, rerun after T036`, its config, versions and shard known, `- chromium-only test: pending`
  and every other run field pending; earlier blocks unchanged. No `mutate.yml` change and no dispatch: the
  orchestrator dispatches `configuration=browser` at the landed commit and fills the block.
- 2026-12-04 — build_T036: Verify run from the worktree root in Git Bash with `NX_ISOLATE_PLUGINS=false`: exit 0
  (both `npm ci` runs, `nx run-many -t typecheck lint test -p calculus` 3 of 3 succeeded, `nx format:check --all`
  clean). `node tools/public-paths.ts`: exit 0.
- 2026-12-04 — orchestrator Verify (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      35ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx format:check --all
  ```
- 2026-12-04 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-04 — orchestrator regression Verify of T028 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  
  113 packages are looking for funding
    run `npm fund` for details
  
  14 vulnerabilities (13 moderate, 1 critical)
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-04 — orchestrator regression Verify of T032 (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      55ms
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
- 2026-12-04 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t036-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      50ms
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
- 2026-12-04 — orchestrator regression Verify of T002 retired: superseded by T037
- 2026-12-04 — orchestrator regression Verify of T031 retired: superseded by T036
