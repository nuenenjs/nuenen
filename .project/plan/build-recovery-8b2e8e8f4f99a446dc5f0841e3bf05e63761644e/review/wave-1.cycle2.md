# Review — wave 1, cycle 2

Wave verdict: pass
Cycle: 2
Depth: full
Tasks reviewed: 15

Inspection mode: immutable patch. The brief supplies one sidecar at the review base 0f8ca24f8fdf281554359bfcb053af9a127f9fef, and every landing commit is an ancestor of it. The identities of the fifteen tasks of cycle 1 are settled there and reused. New this cycle: T037's landing d4810fc6825e48606ac2e6bb1fcb344414456194 has parent 399e874 (its recorded `base`) and changes only its own task file (orchestrator `status`, `agent`, `base` plus appended Log); `git diff 399e874 d4810fc -- package.json` and `git diff d4810fc 0f8ca24 -- package.json` are both empty. T036's landing f16ce42 has parent 3fd3827 (its recorded `base`) and changes only `docs/records/mutation/calculus.md`, `packages/calculus/stryker.browser.config.json` and its own task file (orchestrator fields plus appended Log); `git diff f16ce42 0f8ca24` on the browser config is empty, and the only later change to the record is the orchestrator's fill commit 0f8ca24 (`build:`), which replaces the new block's `pending` fields. Regression scope since the cycle 1 base ee6d94f: outside `.project/`, the commits touch `package.json` (`check:targets` gains `public-paths`), root `project.json` (a new `public-paths` target), AGENTS.md, new `tools/public-paths.ts` and `tools/local-paths.ts` with tests, `.gitattributes`, `.githooks/pre-commit`, `.claude/agents/oracle-curator.md`, and T036's two files; `.github/`, `docs/records/ci/`, `docs/records/workflow-reviews.md` and every `packages/` file other than the browser config are unchanged. Every commit in `ee6d94f..0f8ca24` has the public gmail address as author and committer.

## T001 — Run the z3 spike from the repository's own install: pass

- ✅ T001/AC1 — settled in cycle 1 (`package.json` devDependency `"z3-solver": "5.4.1"`, lockfile integrity); T036's and T037's regression Verifies of T001 (2026-12-04) print `-- z3-solver@5.4.1`, exit 0.
- ✅ T001/AC2 — `docs/records/z3-spike.md` unchanged since cycle 1; the same regression Verifies print lines 31-34 `- unsat: yes`, `- sat with a model: yes (x = 7, y = 3)`, `- unknown with reason timeout: yes`, `- clean exit after killThreads: yes`.
- ✅ T001/AC3 — settled in cycle 1; no `.scratch/` path is tracked, and no commit since adds one.
- ✅ T001/IF1 — settled in cycle 1; the record is unchanged.

Warnings (non-blocking):
- none (cycle 1's local-user-path warning on this task file no longer holds: `git grep` over the committed blobs at 0f8ca24 under `.project/tasks` finds no home-folder path but the placeholder account `u` in T029, now that the `local-paths` clean filter stores GSD Path's records).

Contract violations (blocking):
- none

## T002 — Set up the package workspace with the first calculus package: pass

- ✅ T002/AC1 — T002's Verify is retired (superseded by T037); its checks run in T037's Verify, orchestrator Verify at d4810fc exit 0: `nx run-many -t typecheck lint test -p calculus` 3 tasks succeeded, `nx show project calculus --json` matched `"test-browser"`; `packages/calculus/project.json` is unchanged since cycle 1, one tag `pkg:calculus`.
- ✅ T002/AC2 — `packages/calculus/src/skip.test.ts` unchanged; run 47442857239's log lists `skip.test.ts` with both `skip` tests in the browser config's initial test run.
- ✅ T002/AC3 — `eslint.config.ts` unchanged since cycle 1 (11 `sourceTag` rows); T037's Verify checked the eleven distinct rows, `pkg:lint-calculus` and `pkg:notation`.
- ✅ T002/AC4 — `package.json` `check:targets` lists `test-browser` and `check` starts `npm run check:targets` (T037/AC1); root `project.json` `overlap` still ends with `packages`; AGENTS.md line 186 keeps "`test-browser` is a heavy run and runs in CI".
- ✅ T002/AC5 — `package.json` lines 30, 34, 38 pin `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1, `vitest` 5.1.1; `@nx/eslint` and `@nx/eslint-plugin` are exact `24.0.6` (lines 24-25).
- ✅ T002/IF1 — settled in cycle 1; the calculus package files are unchanged except `stryker.browser.config.json` (T036), which the layout contract does not name.
- ✅ T002/IF2 — settled in cycle 1; `src/index.ts` unchanged.

Warnings (non-blocking):
- AC1's "one tag" reading carried over from cycle 1 (Nx also derives `npm:` tags).

Contract violations (blocking):
- none

## T003 — Amend the docs-audit fix-doc rows in place: pass

- ✅ T003/AC1 — settled in cycle 1; no commit since touches `references/oracle-firewall.md`'s amended text.
- ✅ T003/AC2 — settled in cycle 1; tracker files unchanged since.
- ✅ T003/AC3 — settled in cycle 1; tracker files unchanged since.
- ✅ T003/AC4 — settled in cycle 1 (orchestrator Verify exit 0, overlap clean on all seven files).

Warnings (non-blocking):
- AC2's "ends with" reading carried over from cycle 1.

Contract violations (blocking):
- none

## T004 — Set up StrykerJS on both calculus Vitest configs for the mutation workflow: pass

- ✅ T004/AC1 — `packages/calculus/project.json` unchanged since cycle 1 (uncached `mutate`, `browser` configuration on `stryker.browser.config.json`); T036 adds only `"related": false` to the browser config's `vitest` object; root `package.json` still pins `@stryker-mutator/vitest-runner` 10.1.1; T036's and T037's regression Verifies of T004 exit 0.
- ✅ T004/AC2 — `mutate.yml` unchanged since cycle 1; run 47442857239 (workflow_dispatch on `gsd-path/M001`, `CONFIGURATION: browser`, checkout of f16ce42) ran `nx run calculus:mutate:browser --mutate=packages/calculus/src/index.ts`, conclusion success.
- T004/AC3 — disposition: Lars, 2026-12-01 (C6): C6 replaces the quoted Chromium launch line with a test that passes only in Chromium, carried by T032 and repaired by T036 (judged under T032/AC4 and T036/AC2 below).
- ✅ T004/IF1 — the browser config keeps `tempDirName` `../../reports/mutation/calculus` and no checker; `related: false` changes which tests run, not which files are mutated: run 47442857239 logs "Found 1 of 13 file(s) to be mutated" and "Instrumented 1 source file(s) with 14 mutant(s)", the same 14 mutants as the Node.js config.
- ✅ T004/IF2 — the new block "Browser Mode config, rerun after T036" carries `- run: https://github.com/nuenenjs/nuenen/actions/runs/47442857239`, `- commit: f16ce42840d1a73eeb1ac92d425fd6ac58bb771e`, `- result: success`, `- longest job: Mutate calculus packages/calculus/src/index.ts, 0.8 minutes` (job 22:59:12Z to 23:00:00Z).
- T004/IF3 — disposition: Lars, 2026-12-01 (C6): C6 replaces the `- browser launch:` line with the `- chromium-only test:` line of T032's contract.
- ✅ T004/IF4 — `docs/records/workflow-reviews.md` unchanged since cycle 1; the T004 entry holds both filled verdicts.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T005 — Add the ci configuration, the mod-types snapshot and the GitHub Actions check workflow: pass

- ✅ T005/AC1 — settled in cycle 1; T037's regression Verify of T005 (2026-12-04) ran `check:targets -c ci --projects=tooling`, 6 tasks succeeded, exit 0.
- ✅ T005/AC2 — `.github/workflows/check.yml` unchanged since cycle 1.
- ✅ T005/AC3 — settled in cycle 1; `.claude/mods/types-snapshot/` unchanged.
- ✅ T005/AC4 — AGENTS.md lines 207-215 keep the check scripts, the `ci` configuration with both left-out targets and the per-project jobs; line 272 keeps the snapshot version line.
- ✅ T005/AC5 — settled in cycle 1; review record unchanged.
- ✅ T005/AC6 — `docs/records/ci/first-run.md` unchanged since cycle 1.
- ✅ T005/IF1 — `check:targets` is `nx run-many -t typecheck lint test test-browser test-mods overlap public-paths`; every contracted target is in the one list, extra arguments still pass through (`check:ci` runs `npm run check:targets -- -c ci`), and `tooling:test` and `tooling:overlap` keep their `ci` echo; `public-paths` runs its default command under `-c ci`, as "every other target" allows.
- ✅ T005/IF2 — settled in cycle 1; first-run record unchanged.
- ✅ T005/IF3 — settled in cycle 1; review record unchanged.

Warnings (non-blocking):
- IF1 quotes the target list without `public-paths`, which commit 656e2a9 (outside this wave, AGENTS.md: Lars, 2026-12-01, "Windows-username paths leaked: This must be resolved and prevented in the future.") appended. Passed on the reading that the contract fixes the one list and its required targets; the contract text needs updating (T023 changes this contract anyway).

Contract violations (blocking):
- none

## T026 — Fix the round 1 review findings on T005's mod-types check and check workflow: pass

- ✅ T026/AC1 — settled in cycle 1; `tools/mod-types-hash.ts` and its test unchanged since.
- ✅ T026/AC2 — settled in cycle 1; tests unchanged.
- ✅ T026/AC3 — root `project.json` `typecheck` unchanged (the only change is the added `public-paths` target).
- ✅ T026/AC4 — `check.yml` unchanged since cycle 1.
- ✅ T026/AC5 — AGENTS.md lines 259-260 keep Lars's three quotes on the review tools; line 272 keeps where the version lives.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T027 — Fix the round 2 review findings on T026's mod-types check: pass

- ✅ T027/AC1 — settled in cycle 1; `tools/mod-types-hash.ts` and its test unchanged.
- ✅ T027/AC2 — AGENTS.md mod-types bullet kept (line 272 onward); `check.yml` unchanged.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T028 — Fix the review findings on T004's StrykerJS sandbox, mutate target and mutation workflow: pass

- ✅ T028/AC1 — `tempDirName` `../../reports/mutation/calculus` kept in `stryker.browser.config.json` at the review base, and the file still has no `mutate` key (T036 adds only `related`).
- ✅ T028/AC2 — `packages/calculus/project.json` unchanged; run 47442857239 logs the interpolated `stryker.js run stryker.browser.config.json --mutate ../../packages/calculus/src/index.ts`.
- ✅ T028/AC3 — `mutate.yml` unchanged since cycle 1; run 47442857239 shows the listing step's `configuration browser needs files` guard and the `mutation-` artifact name built with `jq --arg`.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T029 — Make the oracle-guard mod test's transcript fixtures absolute on every platform: pass

- ✅ T029/AC1 — settled in cycle 1; `register.test.ts` unchanged; T037's regression Verify of T005 ran `test-mods`, exit 0.
- ✅ T029/AC2 — settled in cycle 1; first-run record unchanged.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T030 — Move this checkout's stale Nx native-cache entry aside after every install on Windows: pass

- ✅ T030/AC1 — settled in cycle 1; `tools/nx-native-cache.ts`, its test and the `postinstall` script unchanged.
- ✅ T030/AC2 — settled in cycle 1.
- ✅ T030/AC3 — settled in cycle 1; T037's regression Verify of T030 (2026-12-04) exit 0.
- ✅ T030/AC4 — AGENTS.md line 188 keeps the postinstall and its reason.

Warnings (non-blocking):
- AC3's daemon-across-install warning carried over from cycle 1.

Contract violations (blocking):
- none

## T031 — Record the first calculus mutation runs and the rewritten lineage in the CI records: pass

- ✅ T031/AC1 — T031's Verify is retired (superseded by T036); against the tree: `rg pending docs/records/mutation/calculus.md` finds nothing at the review base (the orchestrator filled T036's block), and the record keeps run 46517044842's score 14.29, its counts, survivors and longest job, and run 46517052032's result (T036/AC5).
- ✅ T031/AC2 — `docs/records/ci/first-run.md` line 23 names 731e23d (for 889a767) and b382d50 (for 2fdb98a), unchanged.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T032 — Add calculus's Chromium-only test, kill the first run's survivors and repair the mutation record: pass

- ✅ T032/AC1 — settled in cycle 1; `chromium-only.test.ts` and `vitest.node.config.ts` (line 7 excludes it) unchanged; T036's regression Verify of T032 ran calculus `typecheck lint test`, exit 0.
- ✅ T032/AC2 — settled in cycle 1; run 47442857239 kills all 14 mutants with `builders.test.ts` and `skip.test.ts`.
- ✅ T032/AC3 — record lines 35-89 keep both run addresses, the full SHA with counterpart, longest jobs 0.4 and 1.1 minutes, the dispatch commands, twelve survivor lines and C6's rule; unchanged since cycle 1.
- ✅ T032/AC4 — repaired by T036 under the plan repair that T036/AC4 records (the Node.js rerun block stays "Node.js config, rerun after T032"; the browser rerun is T036's block). Block "Browser Mode config, rerun after T036" (record lines 127-148, filled in 0f8ca24) reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`; run 47442857239 at f16ce42 logs "Initial test run succeeded. Ran 11 tests" (the Node.js config's count is 10) and lists `chromium-only.test.ts` under "All tests" with `covered 0`, the clear-text reporter's NotCovering mark (`packages/core/src/reporters/clear-text-reporter.ts` at StrykerJS v10.1.1, checked in the local clone), not a failure; both reruns have no survivors (`- survivors: none`, `14, 0, 0, 0`).
- ✅ T032/AC5 — settled in cycle 1 (`/lars-verify` verdict `verified`).
- ✅ T032/IF1 — the new block carries run address, full SHA, `- result: success` and the longest job in minutes, matching run 47442857239 (`gh run view`: conclusion success, job 22:59:12Z to 23:00:00Z).
- ✅ T032/IF2 — the T036 block gives date 2026-12-04, the dispatch command (`gh workflow run mutate.yml ... -f ref=f16ce42840d1a73eeb1ac92d425fd6ac58bb771e -f configuration=browser -f files=packages/calculus/src/index.ts`, consistent with the run's checkout and `CONFIGURATION: browser`), config file and Nx configuration, StrykerJS and runner versions 10.1.1, one shard, score 100.00 with counts `14, 0, 0, 0` (the log's table: 14 killed, 0 timeout, 0 survived, 0 no cov), survivors none, and the concluded `- chromium-only test:` line naming the file; `vitest.browser.config.ts` line 7 includes `src/**/*.test.ts`.

Warnings (non-blocking):
- The earlier block "Browser Mode config, rerun after T032" keeps its line `- chromium-only test: not in the initial test run ...` with `- counts for SC10: no`. That is a true record of run 46603004893, which did not include the test; the contract gives no shape for a read run that does not count. Passed on the reading that the contracted line applies to the counting browser run; the contract needs tightening.

Contract violations (blocking):
- none

## T033 — Make the check workflow print each task's output and repair the first-run record: pass

- ✅ T033/AC1 — `check.yml` unchanged since cycle 1.
- ✅ T033/AC2 — settled in cycle 1; `project.json` `test-mods` still has no `configurations`.
- ✅ T033/AC3 — first-run record unchanged.
- ✅ T033/AC4 — first-run record unchanged.
- ✅ T033/AC5 — AGENTS.md line 215 keeps `npm run check:targets -- -c ci --projects=<project> --output-style=static`.
- ✅ T033/IF1 — `check.yml` unchanged.
- ✅ T033/IF2 — first-run record unchanged.
- ✅ T033/IF3 — review record unchanged.

Warnings (non-blocking):
- First block's unitless `- longest job: 0.7` carried over from cycle 1.

Contract violations (blocking):
- none

## T034 — Stop StrykerJS from rewriting tooling's TypeScript files in its sandbox: pass

- ✅ T034/AC1 — root `stryker.config.json` unchanged since cycle 1.
- ✅ T034/AC2 — `docs/records/mutation/tooling.md` unchanged.
- ✅ T034/AC3 — settled in cycle 1 (run 46550355145).
- ✅ T034/IF1 — settled in cycle 1.
- ✅ T034/IF2 — settled in cycle 1.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## T035 — Create the calculus Browser Mode control skill with /lars-create-verification: pass

- ✅ T035/AC1 — settled in cycle 1; T036's second regression Verify of T035 (2026-12-01) printed every check `[OK]`, exit 0.
- ✅ T035/AC2 — settled in cycle 1; skill folder unchanged.
- ✅ T035/AC3 — settled in cycle 1.
- ✅ T035/AC4 — settled in cycle 1.
- ✅ T035/AC5 — AGENTS.md line 251 keeps the Browser Mode exception with `Lars, 2026-12-01: "1-2: OK"`.

Warnings (non-blocking):
- Cycle 1's warning stands: the AGENTS.md line was added by the orchestrator after a classifier refusal, quoting the same approval as the plan ruling; Lars should confirm that edit.

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ Unchanged since cycle 1: `docs/records/z3-spike.md` records all four outcomes `yes` from the root install of z3-solver 5.4.1; the 2026-12-04 regression Verifies of T001 reprint them. E1 belongs to T009; N7 dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share, now carried by T037's Verify (T002's retired): `calculus` passes `typecheck`, `lint`, `test` and `nx show project calculus` lists `test-browser` (orchestrator Verify at d4810fc, exit 0); the eleven-row boundary table is in `eslint.config.ts`. The other three projects and the throwaway-file refusal belong to later waves. E3 and N8 dismissed.

### SC10 — Each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint, and the browser-config run's initial test run passes with a test that passes only in Chromium.: pass
- ✅ Browser-config clause: run 47442857239 at f16ce42 (`docs/records/mutation/calculus.md`, "Browser Mode config, rerun after T036") logs "Initial test run succeeded. Ran 11 tests", one more than the Node.js config's 10, with `chromium-only.test.ts` listed among the initial run's tests; that test asserts `Chromium` among `navigator.userAgentData.brands` and failed under Node.js (T032 Log), so the initial run passes only in Chromium (C6). `tooling` has its run after T034. The last-checkpoint runs of the four packages belong to T019 to T024. E14 and N13 dismissed.

### SC11 — The docs-audit fix-doc rows are amended with Errata lines, and `node tools/source-overlap.ts` reports no overlap on the amended files and the new package docs.: pass
- ✅ Unchanged since cycle 1 (T003/AC3, AC4: rows amended, overlap clean on the seven files); row 2 and the package docs come later. N5 held; E15 dismissed.

### SC12 — At the GitHub Actions `npm run check` workflow, a run on an x64 Linux runner for a pushed commit completes green with the four packages' `typecheck`, `lint`, `test` and `test-browser` included, and its log names each store-dependent target and how it was handled.: pass
- ✅ Unchanged since cycle 1: `check.yml` and `docs/records/ci/first-run.md` untouched; run 46550325809 on `ubuntu-latest` green with `skip.test.ts` in `browser (chromium)` and both left-out lines. E16 (`cancel-in-progress: true`) and N1 (no store step) held. The four-package run belongs to T023 and T025.

## Fixed since last cycle

- (SC10) The record holds one rerun block per config for the runs dispatched at this task's landed commit, per the mutation record contract; once the orchestrator fills them, the browser block reads `- result: success` and `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, and every survivor of both reruns has a disposition. — confirmed fixed: T036 (f16ce42) sets the runner's `related` to false, and run 47442857239 ran 11 tests including `chromium-only.test.ts`; block "Browser Mode config, rerun after T036" holds the contracted lines, no survivors.
- Mutation record (T032's interface contract, the `- chromium-only test:` line) — confirmed fixed: the counting browser block carries `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run`, concluded from the log's initial-run line and the browser config's `src/**/*.test.ts` include.
- SC10 browser-config clause — confirmed fixed by the same run.
- Regressions: none found. `public-paths` added to `check:targets` outside this wave keeps every contracted target (warning under T005).
- Repair task T036, "Fix wave 1 cycle 1 review findings in T004, T032" (wave 9, landing f16ce42, record fill 0f8ca24), judged here because the wave gate admits only wave 1's fifteen task sections: pass. AC1 — this wave's share: the browser-config run's initial test run passed with the Chromium-only test, and `tooling` has its run after T034; the four packages' last-checkpoint runs belong to T019 to T024 (warning: AC1 copies SC10 whole, so it needs tightening). AC2 and AC3 — as T032/AC4 and T032/IF2 above. AC4 — f16ce42 sets `"related": false` inside the `vitest` object of `packages/calculus/stryker.browser.config.json`; the record's third Browser Mode block is headed `## Browser Mode config, rerun after T036`, landed with `- chromium-only test: pending` and holds the passed line after 0f8ca24; only `configuration=browser` was dispatched (run 47442857239); T036's Log cites the option in `packages/vitest-runner/schema/vitest-runner-options.json` at v10.1.1, and the run's test count rose from 10 to 11. AC5 — the record names 46517044842 (line 35), 46517052032 (line 74) and 14.29 (line 41); `first-run.md` line 23 names 731e23d and b382d50. AC6 — 12 `  - survivor:` lines, all 12 matching `  - survivor: [^:]+: (killed by|equivalent|runner defect)`; the T036 rerun has none. Orchestrator Verify 2026-12-04 exit 0 (ledger entry for f16ce42, `exit_code: 0`). No path outside its `files` and task file changed.
- Repair task T037, "Carry the workspace Verify of T002 onto the check:targets script" (wave 9, landing d4810fc): pass. AC1 — `package.json` `"check:targets": "nx run-many -t typecheck lint test test-browser test-mods overlap public-paths"` and `"check": "npm run check:targets && nx format:check --all"`; AGENTS.md line 207 names `npm run check:targets` as the one target list. AC2 — orchestrator Verify at d4810fc exit 0 (ledger `exit_code: 0`): `npm ci`, calculus `typecheck lint test` (3 tasks succeeded), the `test-browser` match, eleven distinct `sourceTag` rows with `pkg:lint-calculus` and `pkg:notation`, the three exact pins, no `@nx/` range. AC3 — d4810fc changes only its task file; `git diff 399e874 d4810fc -- package.json` is empty. IF1 — as T005/IF1 (warning: it repeats T005's target list without `public-paths`, which `check:targets` already held at T037's base 399e874).

## Summary for orchestrator

- blocked findings: none
- repeat offenders: SC10's browser-config clause failed in two earlier reviews for two different reasons and now passes through run 47442857239.
- warnings worth a human eye: T035's AGENTS.md line (approval quote identical to the plan ruling; Lars to confirm); the check-scripts contract in T005/IF1 and T037/IF1 omits `public-paths`, which `check:targets` now runs; T036/AC1 copies SC10 whole, including later waves' scope; the T032 browser rerun block keeps a non-counting line the contract has no shape for.
