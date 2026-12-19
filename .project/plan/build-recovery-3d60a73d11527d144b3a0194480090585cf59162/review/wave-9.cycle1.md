# Review — wave 9, cycle 1

Wave verdict: pass
Cycle: 1
Depth: full
Tasks reviewed: 2

Inspection mode: immutable patch. The sidecar is at review base c39967e3c27e92032795eda8f957e0c66058539a; both landings were inspected with `git show` and `git diff` on the recorded commits. The rebased landings 5cfb1b8 (T036) and 741f063 (T037) are bound to their original landings f16ce42 and d4810fc by `.project/build/rebase-adoption.json` (ruling: Lars, 2026-12-19, rebase onto `origin/main`); for both entries `context_changed` is false and `original_task` equals `adopted_task`, and `git range-diff` reports each original and rebased commit as identical patches (`=`). Identity (a): `f16ce42^` is 3fd382749644440fd3b639be1cbfe79a28b36e6c and `d4810fc^` is 399e874bf444aba34d11f5819d99b4e45fe0030d, each the task file's recorded `base`. Identity (b): `git diff f16ce42 5cfb1b8` on T036's two declared files is empty; at the review base `packages/calculus/stryker.browser.config.json` equals the landing blob, and the later changes to `docs/records/mutation/calculus.md` (be8fcb7, the orchestrator's fill of T036's block, then T019, T020, T048, T049) were read for the criteria below. Verify evidence: each task's Log holds `orchestrator Verify ... pass, exit 0`, and `.project/build/verify-ledger.jsonl` records `exit_code` 0 for d4810fc and f16ce42. No task in this wave owns an INTENT success criterion (both task files: Intent coverage None; PLAN.md Intent coverage names neither), so Intent coverage is omitted.

## T036 — Fix wave 1 cycle 1 review findings in T004, T032: pass

- ✅ T036/AC1 — this wave's share is the browser-config clause: run 47442857239 (`gh run view`: conclusion success, `workflow_dispatch`, log names f16ce42840d1a73eeb1ac92d425fd6ac58bb771e 16 times) logs "Initial test run succeeded. Ran 11 tests" and names `chromium-only.test.ts`, one more test than the Node.js config's 10; the last-checkpoint runs of the four packages and `tooling` belong to T019 to T024 in later waves, as the wave 1 review recorded.
- ✅ T036/AC2 — at review base, `docs/records/mutation/calculus.md` block "Browser Mode config, rerun after T036" (filled in be8fcb7) reads `- result: success`, `- chromium-only test: packages/calculus/src/chromium-only.test.ts passed in the initial test run` (line 146) and `- survivors: none`; with T032's "Node.js config, rerun after T032" block (`14, 0, 0, 0`, survivors none) these are the two reruns T036/AC4 defines.
- ✅ T036/AC3 — the filled block gives date 2026-12-04, the `gh workflow run mutate.yml` command with `-f ref=f16ce42... -f configuration=browser -f files=packages/calculus/src/index.ts`, config file and Nx configuration `browser`, StrykerJS and vitest-runner 10.1.1, one shard, score 100.00 with `14, 0, 0, 0`, survivors none, and the concluded `- chromium-only test:` line; `vitest.browser.config.ts` line 7 includes `src/**/*.test.ts`, so the config's Vitest includes the named file. At landing the line read `- chromium-only test: pending` (5cfb1b8, line 145), as the contract requires before the run is read.
- ✅ T036/AC4 — `packages/calculus/stryker.browser.config.json` lines 5-6 at 5cfb1b8: `"configFile": "vitest.browser.config.ts"`, `"related": false` inside `vitest`; the record gains the third Browser Mode block headed `## Browser Mode config, rerun after T036` (line 127), `pending` at landing and the AC2 passed line after the fill; only `configuration=browser` was dispatched (no Node.js rerun block added).
- ✅ T036/AC5 — at landing and at review base the record names 46517044842 and 46517052032 and the score 14.29, and `docs/records/ci/first-run.md` names 731e23d and b382d50 (`rg` counts checked at both commits); T031's Verify is retired in T036's Log ("orchestrator regression Verify of T031 retired: superseded by T036").
- ✅ T036/AC6 — every `  - survivor:` line matches `^  - survivor: [^:]+: (killed by|equivalent|runner defect)`: 12 of 12 at 5cfb1b8 and 149 of 149 at review base.
- ✅ T036/IF1 — the task's only Interface contract bullet is `None`; no interface to check.

Warnings (non-blocking):
- T032's earlier block "Browser Mode config, rerun after T032" (line 121) keeps `- chromium-only test: not in the initial test run ...`, a shape the mutation record contract does not list; it is the historical non-counting run, the finding's fix (contracted line in a new block after redispatch) is met, and the wave 1 review left it as a warning too.
- T036/AC1 copies SC10 whole, including the last-checkpoint runs owned by later waves.

Contract violations (blocking):
- None. 5cfb1b8 changes only `docs/records/mutation/calculus.md`, `packages/calculus/stryker.browser.config.json` and the task file; the task-file hunks are `status`, `agent` and `base` (lines 7-9) and Log lines appended after `## Log` (hunk at line 474, `## Log` at line 104 of the parent).

## T037 — Carry the workspace Verify of T002 onto the check:targets script: pass

- ✅ T037/AC1 — `package.json` at 741f063 line 12 `"check:targets": "nx run-many -t typecheck lint test test-browser test-mods overlap public-paths"`, line 13 `"check": "npm run check:targets && nx format:check --all"`; AGENTS.md names `npm run check:targets` (2 matches); orchestrator Verify at d4810fc exit 0, ledger exit_code 0. T002's Verify is retired ("orchestrator regression Verify of T002 retired: superseded by T037").
- ✅ T037/AC2 — the same Verify ran `npm ci`, `nx run-many -t typecheck lint test -p calculus` (3 tasks succeeded) and matched `"test-browser"` in `nx show project calculus --json`; at 741f063 `eslint.config.ts` has 11 distinct `sourceTag` values, and `package.json` pins `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1 and `@nx/` packages at exact versions (lines 24-38).
- ✅ T037/AC3 — `git diff 399e874 741f063 -- package.json` is empty and the landing's only changed path is the task file.
- ✅ T037/IF1 — `check:targets` is the one list and takes extra arguments (`check:ci` passes `-- -c ci`); `check` and `check:ci` run it then `nx format:check --all`; `.github/workflows/check.yml` at 741f063 runs `npm run check:targets -- -c ci "--projects=$PROJECT"` (line 102) and a format job (line 120), with `timeout-minutes` 10, 15 and 10. The list adds `public-paths`, appended by an orchestrator commit under Lars's ruling recorded in AGENTS.md (2026-12-01); T037 made no product change.

Warnings (non-blocking):
- T037/IF1's quoted target list omits `public-paths`, which the scripts hold; the contract text lags the tree, as the wave 1 review also noted for T005/IF1.

Contract violations (blocking):
- None. 741f063 changes only `.project/tasks/T037-check-targets-replaces-t002-verify.md`: `status`, `agent` and `base` plus Log lines appended after `## Log`.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none; the wave 1 cycle 1 findings `sc10`, `t032_ac4` and `t032_interface_contract` that T036 repairs are met by run 47442857239 and the filled block.
- warnings worth a human eye: the check-scripts contract text (T005/IF1, T037/IF1) omits `public-paths`; T032's non-counting browser block keeps a line shape the record contract does not list.
