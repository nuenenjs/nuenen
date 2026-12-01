---
id: T036
title: Fix wave 1 cycle 1 review findings in T004, T032
wave: 9
deps: [T004, T032]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .github/workflows/mutate.yml
  - .gitignore
  - .prettierignore
  - docs/records/mutation/calculus.md
  - docs/records/workflow-reviews.md
  - package-lock.json
  - package.json
  - packages/calculus/project.json
  - packages/calculus/src/builders.test.ts
  - packages/calculus/src/chromium-only.test.ts
  - packages/calculus/stryker.browser.config.json
  - packages/calculus/stryker.config.json
  - packages/calculus/vitest.node.config.ts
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

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.
2. (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every survivor of both reruns has a disposition.
3. Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).

## Verify

```bash
set -e
(
ls packages/calculus/stryker.config.json packages/calculus/stryker.browser.config.json docs/records/mutation/calculus.md && rg -q '^- browser launch: ' docs/records/mutation/calculus.md && rg -q 'stryker\.browser\.config\.json' packages/calculus/project.json && rg -q '"@stryker-mutator/vitest-runner": "10\.1\.1"' package.json && npm ci && npm exec -- nx show project calculus --json | rg -q '"mutate"'
)
(
ls packages/calculus/src/chromium-only.test.ts packages/calculus/src/builders.test.ts && rg -q 'chromium-only\.test\.ts' packages/calculus/vitest.node.config.ts && rg -q '^- chromium-only test: ' docs/records/mutation/calculus.md && rg -q 'https:[/][/]github\.com/nuenenjs/nuenen/actions/runs/46517052032' docs/records/mutation/calculus.md && rg -q 'https:[/][/]github\.com/nuenenjs/nuenen/actions/runs/46517044842' docs/records/mutation/calculus.md && rg -q '889a767710b3ff8b13545b343e228e3d301a2e09' docs/records/mutation/calculus.md && test "$(rg -c '^- longest job: .*[0-9]+(\.[0-9]+)? minutes?$' docs/records/mutation/calculus.md)" -ge 2 && test "$(rg -c '^  - survivor: ' docs/records/mutation/calculus.md)" -ge 12 && rg -q 'counts when its initial test run passes with a test that passes only in Chromium' docs/records/mutation/calculus.md && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus && npm exec -- nx format:check --all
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
