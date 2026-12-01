# Wave panel

Mode: detected
Wave: 1
Cycle: 1
Families: deepseek
Actionable: 0
Warnings: 5
Conflicts: 0

## Actionable

- none

## Warnings

- medium / criterion — T032 / acceptance 4 (SC10), and T025 / acceptance 3
  evidence: `docs/records/mutation/calculus.md:104, :118-125`; `packages/calculus/stryker.browser.config.json:4-6`; `packages/calculus/src/chromium-only.test.ts:1`; `node_modules/@stryker-mutator/vitest-runner/src/vitest-test-runner.ts:250, :252-259, :292-295`; `node_modules/@stryker-mutator/vitest-runner/dist/schema/vitest-runner-options.json:18-22`; `.project/tasks/T032-calculus-chromium-proof-and-survivors.md:99, :118-121`; `.project/tasks/T025-milestone-reviews.md:50`; `.project/review/wave-1.cycle1.md:163, :229-231`
  found: The canonical failure is confirmed, with the mechanism at the pinned runner. At v10.1.1 (package.json line 3) `vitest.related` is a boolean under the `vitest` key with default true (schema lines 18-22); the dry run passes the mutated files as `relatedFiles` (vitest-test-runner.ts:250, :292-295), and the runner itself warns to disable it or import the source files (lines 252-259). `chromium-only.test.ts` imports only `vitest`, so the browser rerun's initial test run (10 tests, the Node.js count) never saw it. Beyond the canonical fix, neither the mutation-record contract nor T025/AC3 reads an initial-test-run count: T025 greps the chromium-only line's exact text, and the browser block's count appears only inside its "not in the initial test run" note. A repaired line can therefore be written without run evidence, which is the failure mode that has now blocked SC10 twice.
  fix: set `"related": false` in the `vitest` block of `packages/calculus/stryker.browser.config.json` (the option the runner's warning names: `{ "configFile": "vitest.browser.config.ts", "related": false }`), redispatch `mutate.yml` with `configuration=browser` for `packages/calculus/src/index.ts`, and write the contracted line only when the log's initial test run reports 11 tests (the Node.js 10 plus the Chromium-only file). The mutant runs then also execute all three browser files, which the current 0.8-minute job has room for. The alternative the canonical review gives — importing `./index.ts` from the test — needs a lint-visible use of that import, because an unused import fails the package's `strictTypeChecked` lint. Also add `- initial test run: <n> tests` to both rerun blocks and to the mutation-record contract, and make T025/AC3's Verify parse the two counts and fail unless the browser count exceeds the Node.js one.
  source: wave-1.cycle1.panel.deepseek.md

- medium / criterion — T030 / acceptance 3
  evidence: `.project/tasks/T030-retire-stale-nx-native-cache-entry.md:79-80, :86, :118-127`; `.project/review/wave-1.cycle1.md:136-142`
  found: AC3 names the Verify as the evidence that an Nx command after a second `npm ci`, "while an Nx daemon started before it is still alive", loads the binding from the cache, and that a third `npm ci` succeeds. The Verify starts no long-lived process; the task's own Log records that the daemon exits during `npm ci`, so its own Verify cannot produce the condition. The held-process proof is the coder's scratchpad script `t030-held-proof.ts` (Log lines 121-125), which is not in the repository and is not an Nx daemon. The canonical review warns and passes on the Verify the criterion names, but the criterion as written has no committed evidence.
  fix: commit a holder-based Verify step (load the binding through Nx in a child that stays alive, then `npm ci`, `nx show projects`, and a third `npm ci`) and record its output; or amend AC3 to the stale-entry condition the current Verify shows and cite the held-process proof as a separate, committed evidence item.
  source: wave-1.cycle1.panel.deepseek.md

- medium / criterion — INTENT N6 (SC13), and AGENTS.md's public-repository rule
  evidence: `.project/tasks/T001-z3-spike.md:74`; `.project/tasks/T030-retire-stale-nx-native-cache-entry.md:56-58`; `.project/tasks/T031-record-calculus-mutation-runs.md:25-27`; `AGENTS.md:165-166`; `.project/tasks/T025-milestone-reviews.md:25`; `.project/review/wave-1.cycle1.md:242-243`
  found: Three committed task files hold absolute local user paths in the public repository: `C:\Users\<user>\.gsd-path\...` (T001's Verify output) and `C:\Users\<user>\AppData\Local\Temp\claude\...` (T030's Approach and T031's Context). T001's own Approach (line 29) says to keep local user paths out of the record. The canonical review defers this to T025's SC13 review, but T025/AC2's N6 method (Approach line 25) lists only email-shaped tokens and author/committer identities, so these paths would pass it.
  fix: replace the three paths with a placeholder (for example `<sidecar>` and `<scratchpad>`) in a wave-1 fix task, and add a local-path pattern (`C:\Users\`, `/home/`) to T025/AC2's N6 scan so the check can see what it is meant to catch.
  source: wave-1.cycle1.panel.deepseek.md

- low / criterion — T005 / acceptance 6 (SC12), and T033 / acceptance 3
  evidence: `docs/records/ci/first-run.md:28-29, :43-44`; `.project/tasks/T005-ci-workflow.md:61`; `.project/tasks/T033-check-workflow-task-output.md:51, :95-96`; `.project/review/wave-1.cycle1.md:188`
  found: The first block reads `- longest job: 0.7 (`Check calculus` and `Check tooling`, 41 s each, ...)`; the second reads `- longest job: 0.6 minutes`. The CI record contract's shape is `- longest job: <minutes>`, and T033/AC3 asks for the longest job "in minutes". The value is minutes (0.7 = 42 s), but the line does not say so, and the canonical review warns rather than failing it.
  fix: write `0.7 minutes` in the same repair that touches the records.
  source: wave-1.cycle1.panel.deepseek.md

- low / criterion — T034 / Interface contract (mutation record) against T034 / acceptance 3
  evidence: `.project/tasks/T034-stryker-keep-type-checks.md:48, :60-62`; `docs/records/mutation/tooling.md:24-25`; `.project/tasks/T025-milestone-reviews.md:35`; `.project/review/wave-1.cycle1.md:196-197`
  found: The shared mutation-record contract says every survivor carries one of three dispositions (killed in a named fix task, equivalent with the reason, or a runner defect with an issue number). T034's block records 12 survivors with "dispositions deferred to T024's last-checkpoint block", which T034/AC3 explicitly permits. The same contract text is copied into T025's and T032's Interface contracts, so a later reader following the contract alone would fail the accepted block.
  fix: add one sentence to the mutation-record contract for a setup block, naming the checkpoint block that owns its survivors' dispositions, and keep T034/AC3's wording.
  source: wave-1.cycle1.panel.deepseek.md

## Conflicts

- none

## By family

# Panel — wave 1, cycle 1

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free
- Wave: 1
- Cycle: 1
- Depth: full
- Review base: ee6d94fee635a790b1e3a179ca152e94290189f1
- Tasks reviewed: 15
- Findings: 5
- Canonical review: .project/review/wave-1.cycle1.md

## Findings

### F1
- Severity: medium
- Kind: criterion
- Criterion: T032 / acceptance 4 (SC10), and T025 / acceptance 3
- Evidence: `docs/records/mutation/calculus.md:104, :118-125`; `packages/calculus/stryker.browser.config.json:4-6`; `packages/calculus/src/chromium-only.test.ts:1`; `node_modules/@stryker-mutator/vitest-runner/src/vitest-test-runner.ts:250, :252-259, :292-295`; `node_modules/@stryker-mutator/vitest-runner/dist/schema/vitest-runner-options.json:18-22`; `.project/tasks/T032-calculus-chromium-proof-and-survivors.md:99, :118-121`; `.project/tasks/T025-milestone-reviews.md:50`; `.project/review/wave-1.cycle1.md:163, :229-231`
- Found: The canonical failure is confirmed, with the mechanism at the pinned runner. At v10.1.1 (package.json line 3) `vitest.related` is a boolean under the `vitest` key with default true (schema lines 18-22); the dry run passes the mutated files as `relatedFiles` (vitest-test-runner.ts:250, :292-295), and the runner itself warns to disable it or import the source files (lines 252-259). `chromium-only.test.ts` imports only `vitest`, so the browser rerun's initial test run (10 tests, the Node.js count) never saw it. Beyond the canonical fix, neither the mutation-record contract nor T025/AC3 reads an initial-test-run count: T025 greps the chromium-only line's exact text, and the browser block's count appears only inside its "not in the initial test run" note. A repaired line can therefore be written without run evidence, which is the failure mode that has now blocked SC10 twice.
- Fix direction: set `"related": false` in the `vitest` block of `packages/calculus/stryker.browser.config.json` (the option the runner's warning names: `{ "configFile": "vitest.browser.config.ts", "related": false }`), redispatch `mutate.yml` with `configuration=browser` for `packages/calculus/src/index.ts`, and write the contracted line only when the log's initial test run reports 11 tests (the Node.js 10 plus the Chromium-only file). The mutant runs then also execute all three browser files, which the current 0.8-minute job has room for. The alternative the canonical review gives — importing `./index.ts` from the test — needs a lint-visible use of that import, because an unused import fails the package's `strictTypeChecked` lint. Also add `- initial test run: <n> tests` to both rerun blocks and to the mutation-record contract, and make T025/AC3's Verify parse the two counts and fail unless the browser count exceeds the Node.js one.

### F2
- Severity: medium
- Kind: criterion
- Criterion: T030 / acceptance 3
- Evidence: `.project/tasks/T030-retire-stale-nx-native-cache-entry.md:79-80, :86, :118-127`; `.project/review/wave-1.cycle1.md:136-142`
- Found: AC3 names the Verify as the evidence that an Nx command after a second `npm ci`, "while an Nx daemon started before it is still alive", loads the binding from the cache, and that a third `npm ci` succeeds. The Verify starts no long-lived process; the task's own Log records that the daemon exits during `npm ci`, so its own Verify cannot produce the condition. The held-process proof is the coder's scratchpad script `t030-held-proof.ts` (Log lines 121-125), which is not in the repository and is not an Nx daemon. The canonical review warns and passes on the Verify the criterion names, but the criterion as written has no committed evidence.
- Fix direction: commit a holder-based Verify step (load the binding through Nx in a child that stays alive, then `npm ci`, `nx show projects`, and a third `npm ci`) and record its output; or amend AC3 to the stale-entry condition the current Verify shows and cite the held-process proof as a separate, committed evidence item.

### F3
- Severity: medium
- Kind: criterion
- Criterion: INTENT N6 (SC13), and AGENTS.md's public-repository rule
- Evidence: `.project/tasks/T001-z3-spike.md:74`; `.project/tasks/T030-retire-stale-nx-native-cache-entry.md:56-58`; `.project/tasks/T031-record-calculus-mutation-runs.md:25-27`; `AGENTS.md:165-166`; `.project/tasks/T025-milestone-reviews.md:25`; `.project/review/wave-1.cycle1.md:242-243`
- Found: Three committed task files hold absolute local user paths in the public repository: `C:\Users\<user>\.gsd-path\...` (T001's Verify output) and `C:\Users\<user>\AppData\Local\Temp\claude\...` (T030's Approach and T031's Context). T001's own Approach (line 29) says to keep local user paths out of the record. The canonical review defers this to T025's SC13 review, but T025/AC2's N6 method (Approach line 25) lists only email-shaped tokens and author/committer identities, so these paths would pass it.
- Fix direction: replace the three paths with a placeholder (for example `<sidecar>` and `<scratchpad>`) in a wave-1 fix task, and add a local-path pattern (`C:\Users\`, `/home/`) to T025/AC2's N6 scan so the check can see what it is meant to catch.

### F4
- Severity: low
- Kind: criterion
- Criterion: T005 / acceptance 6 (SC12), and T033 / acceptance 3
- Evidence: `docs/records/ci/first-run.md:28-29, :43-44`; `.project/tasks/T005-ci-workflow.md:61`; `.project/tasks/T033-check-workflow-task-output.md:51, :95-96`; `.project/review/wave-1.cycle1.md:188`
- Found: The first block reads `- longest job: 0.7 (`Check calculus` and `Check tooling`, 41 s each, ...)`; the second reads `- longest job: 0.6 minutes`. The CI record contract's shape is `- longest job: <minutes>`, and T033/AC3 asks for the longest job "in minutes". The value is minutes (0.7 = 42 s), but the line does not say so, and the canonical review warns rather than failing it.
- Fix direction: write `0.7 minutes` in the same repair that touches the records.

### F5
- Severity: low
- Kind: criterion
- Criterion: T034 / Interface contract (mutation record) against T034 / acceptance 3
- Evidence: `.project/tasks/T034-stryker-keep-type-checks.md:48, :60-62`; `docs/records/mutation/tooling.md:24-25`; `.project/tasks/T025-milestone-reviews.md:35`; `.project/review/wave-1.cycle1.md:196-197`
- Found: The shared mutation-record contract says every survivor carries one of three dispositions (killed in a named fix task, equivalent with the reason, or a runner defect with an issue number). T034's block records 12 survivors with "dispositions deferred to T024's last-checkpoint block", which T034/AC3 explicitly permits. The same contract text is copied into T025's and T032's Interface contracts, so a later reader following the contract alone would fail the accepted block.
- Fix direction: add one sentence to the mutation-record contract for a setup block, naming the checkpoint block that owns its survivors' dispositions, and keep T034/AC3's wording.

## Summary

The canonical review's blocking failure of SC10's browser-config clause is confirmed at the runner source (F1): `vitest.related` defaults to true at 10.1.1, the dry run passes the mutated file as the related file, and `chromium-only.test.ts` imports only `vitest`; the fix route the canonical review names is valid under the `vitest` key, and the record should carry the initial test run's count so T025's check can prove it rather than read a sentence. F2 and F3 are the two warnings the canonical review leaves to a human eye, raised here because each shows the recorded gate is weaker than its criterion: T030/AC3's live-daemon condition lives in an uncommitted scratch file, and the committed local user paths in T001, T030 and T031 would pass T025's N6 check as that check is written. F4 and F5 are low-severity record and contract shapes: the first-run block's unit-less longest job, and the shared mutation-record contract's three dispositions against T034's setup-block deferral. The canonical review's T002 tag and T003 map-line warnings are accurate but are not re-filed, and the T035 AGENTS.md approval warning is answered by T035's Context, which records that the approved recommendation (2) included writing that line into AGENTS.md.
