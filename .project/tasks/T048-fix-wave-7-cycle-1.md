---
id: T048
title: Fix wave 7 cycle 1 review findings in T019, T020, T021, T022
wave: 16
deps: [T019, T020, T021, T022]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - docs/records/mutation/calculus.md
  - docs/records/mutation/check.md
  - docs/records/mutation/interpreter.md
  - docs/records/mutation/smt.md
  - packages/calculus/ATTRIBUTION.md
  - packages/calculus/README.md
  - packages/calculus/docs
  - packages/calculus/package.json
  - packages/calculus/src
  - packages/calculus/stryker.config.json
  - packages/check/ATTRIBUTION.md
  - packages/check/README.md
  - packages/check/docs
  - packages/check/package.json
  - packages/check/project.json
  - packages/check/src
  - packages/check/stryker.config.json
  - packages/interpreter/ATTRIBUTION.md
  - packages/interpreter/README.md
  - packages/interpreter/docs
  - packages/interpreter/package.json
  - packages/interpreter/project.json
  - packages/interpreter/src
  - packages/interpreter/stryker.config.json
  - packages/smt/ATTRIBUTION.md
  - packages/smt/README.md
  - packages/smt/docs
  - packages/smt/package.json
  - packages/smt/project.json
  - packages/smt/src
  - packages/smt/stryker.config.json
---

# T048 — Fix wave 7 cycle 1 review findings in T019, T020, T021, T022

## Context

Repair task created from the wave 7 cycle 1 review of T019, T020, T021, T022.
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
2. (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
3. Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
4. (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
5. Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
6. (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
7. (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.

## Verify

```bash
set -e
(
ls packages/calculus/README.md packages/calculus/ATTRIBUTION.md docs/records/mutation/calculus.md && test "$(rg -c '^- run: ' docs/records/mutation/calculus.md)" -ge 3 && rg -q '46517044842' docs/records/mutation/calculus.md && rg -q '46517052032' docs/records/mutation/calculus.md && rg -q '14\.29' docs/records/mutation/calculus.md && rg -q '731e23d' docs/records/ci/first-run.md && rg -q 'b382d50' docs/records/ci/first-run.md && head -1 packages/calculus/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
)
(
ls packages/check/README.md packages/check/ATTRIBUTION.md docs/records/mutation/check.md packages/check/stryker.config.json && head -1 packages/check/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p check
)
(
ls packages/smt/README.md packages/smt/ATTRIBUTION.md docs/records/mutation/smt.md packages/smt/stryker.config.json && head -1 packages/smt/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt
)
(
ls packages/interpreter/README.md packages/interpreter/ATTRIBUTION.md docs/records/mutation/interpreter.md packages/interpreter/stryker.config.json && head -1 packages/interpreter/README.md | rg -q 'Edsger W. Dijkstra' && npm ci && npm exec -- nx run-many -t typecheck lint test -p interpreter
)
```

Heavy: no

## Review findings

### sc10
Criterion: Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.
- Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium. — found: the owned last-checkpoint records are not complete: `docs/records/mutation/check.md`'s T020 block reads `- result: failure` (the `worker.ts` shard ran no test), and the T019, T020, T021 and T022 blocks leave every survivor's disposition pending (calculus 129, check 402, smt 31, interpreter 58 mutants), which their acceptance criteria and the mutation record contract require. The browser-config clause stays met by run 47442857239 (calculus record, "Browser Mode config, rerun after T036"); `tooling`'s run belongs to T024 in wave 8. fix: the T019/AC5, T020/AC5, T020 Mutation setup, T021/AC2 and T022/AC4 fixes above.

### t019_ac5
Criterion: (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/calculus.md` gains a block for the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T019)" (run 50409765527, `- result: success`, score 88.64, `1006, 110, 1, 19`) ends with "their dispositions are pending, to come from the fix task the orchestrator plans for them"; none of the 110 survivors or 19 no-coverage mutants listed in the run's report (all in `packages/calculus/src/index.ts`) has a disposition. fix: plan the fix task PLAN.md, CI evidence, item 3 calls for; give each of the 129 mutants a disposition in the block (killed by a named test in that task through the test-first cycle, equivalent with its reason, or a runner defect with its upstream issue number), then rerun `mutate.yml` for `packages/calculus/src/index.ts` and append the rerun's block.

### t019_interface_contract
Criterion: Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T019 block in `docs/records/mutation/calculus.md` gives every field but lists no survivor and no disposition, only the counts and "dispositions are pending". fix: same change as the AC5 fix: one `- survivor:` line per mutant with its disposition, as the T004 block of the same file does.

### t020_ac5
Criterion: (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/check.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T020)" reads `- result: failure` (run 50411767056, shard `packages/check/src/worker.ts` failed), and "143 survived and 259 with no coverage ... their dispositions, and the failed `worker.ts` shard, are pending"; no mutant has a disposition. PLAN.md, CI evidence, item 3: "A criterion counts only from a record that reads `- result: success`." fix: after the IF1 fix below, rerun `mutate.yml` for all 16 `check` files so the record reads `- result: success`, and give each survivor and no-coverage mutant of that run a disposition (227 of the 259 no-coverage mutants are in `packages/check/src/transfer.ts`, so a test that reaches it is the first target).

### t020_interface_contract
Criterion: Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally.
- Mutation setup (T004 sets the pattern): each package has a stryker.config.json beside its Vitest configs that runs StrykerJS 10.1.1's Vitest runner on the package's Node.js Vitest config with the default mutators and no TypeScript checker, and whose `mutate` globs select the package's source files and no test file; an uncached `mutate` target in its project.json runs it, and `nx run <project>:mutate --mutate=<file>` mutates only `<file>`, a repository path as the shard listing of `.github/workflows/mutate.yml` selects it from those globs. StrykerJS writes its reports and its temporary sandbox under the git-ignored `reports/mutation/<project>` folder at the workspace root, never under the packages folder, which the `overlap` command scans. `calculus` adds a `browser` configuration of `mutate` that runs `packages/calculus/stryker.browser.config.json` on the Browser Mode Vitest config with the same globs. StrykerJS runs only in `mutate.yml`, never locally. — found: `packages/check/stryker.config.json` selects `src/worker.ts`, and `nx run check:mutate --mutate=packages/check/src/worker.ts` cannot mutate it: run 50411767056's shard logged "Vitest failed to find test files related to mutated files" and "No tests were executed", because the package starts `worker.ts` only as a Worker by URL, so no test file imports it and the Vitest runner's default `related: true` finds none (record, T020 block, `- shards:` line). fix: in `packages/check/stryker.config.json` set `"vitest": { "configFile": "vitest.node.config.ts", "related": false }`, as the calculus browser config did for the same cause (calculus record, "Browser Mode config, rerun after T036"), so the initial test run runs every included test file; confirm with the rerun that the `worker.ts` shard's initial test run passes.
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T020 block in `docs/records/mutation/check.md` lists no survivor and no disposition; its counts (`710, 143, 3, 259`) cover 15 of 16 shards. fix: fill the rerun's block with one `- survivor:` line per mutant and its disposition, counts summed over all 16 shards.

### t021_ac2
Criterion: (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/smt.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T021)" (run 50415591556, `- result: success`, score 88.35, `234, 30, 1, 1`) reads "their dispositions are pending"; none of the 30 survivors (23 in `index.ts`, 7 in `z3-adapter.ts`) or the 1 no-coverage mutant has a disposition. fix: give each of the 31 mutants a disposition in the block through the planned fix task, then rerun `mutate.yml` for both `smt` files and append the rerun's block.

### t021_interface_contract
Criterion: Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T021 block in `docs/records/mutation/smt.md` lists no survivor and no disposition. fix: one `- survivor:` line per mutant with its disposition, in the same change as the AC2 fix.

### t022_ac4
Criterion: (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned.
- (SC10) `docs/records/mutation/interpreter.md` records the last-checkpoint run on the Node.js config, dispatched after this task lands, per the mutation record contract, with every survivor dispositioned. — found: block "Node.js config, last checkpoint (T022)" (run 50417117078, `- result: success`, score 88.99, `452, 46, 17, 12`) reads "their dispositions are pending"; none of the 46 survivors or 12 no-coverage mutants in `packages/interpreter/src/index.ts` has a disposition. fix: give each of the 58 mutants a disposition in the block through the planned fix task, then rerun `mutate.yml` for `packages/interpreter/src/index.ts` and append the rerun's block.

### t022_interface_contract
Criterion: Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there).
- Mutation record: `docs/records/mutation/<project>.md` is a CI record for `mutate.yml` runs. For each run it gives the date, the dispatch command as it was run, the config file and Nx configuration, the StrykerJS and runner versions, the shard count, the mutation score with killed, survived, timed-out and no-coverage counts summed over the shards, and each survivor with its disposition (killed by a new test in a named fix task, equivalent with the reason, or a runner defect with the upstream issue number). A Browser Mode config's block carries the line `- chromium-only test: <test file> passed in the initial test run`, which reads `- chromium-only test: pending` until the run is read. The line is concluded, not quoted from the log: it is written when the run's report or log says its initial test run passed and the browser config's Vitest includes that test file, and it names the file (INTENT C6: the test passes only in Chromium, so StrykerJS's initial test run passes only when Vitest ran there). — found: the T022 block in `docs/records/mutation/interpreter.md` lists no survivor and no disposition. fix: one `- survivor:` line per mutant with its disposition, in the same change as the AC4 fix.

## Log

- 2026-12-19 — created by dispatch_driver.py fix-tasks from wave 7 cycle 1
