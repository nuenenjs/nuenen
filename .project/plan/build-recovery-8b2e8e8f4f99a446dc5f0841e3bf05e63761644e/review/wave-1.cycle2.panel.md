# Wave panel

Mode: detected
Wave: 1
Cycle: 2
Families: deepseek
Actionable: 0
Warnings: 3
Conflicts: 0

## Actionable

- none

## Warnings

- medium / criterion — INTENT SC10 (each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint) and T036 acceptance 1
  evidence: `.project/intent/INTENT.md:64-65`; `.project/tasks/T036-fix-wave-1-cycle-1.md:56`; `docs/records/mutation/tooling.md:8-9`; `.project/review/wave-1.cycle2.md:228`; `.project/plan/PLAN.md:204`
  found: The first clause of SC10 has no committed evidence, and the review's evidence line for it is contradicted by the file it cites. `docs/records/mutation/tooling.md:8` says of the only recorded `tooling` block: "It is not a checkpoint run; its survivors are listed here and their dispositions come in T024's last-checkpoint block." No calculus run is a checkpoint run either (T032/T036 are reruns of the setup runs). The canonical review marks SC10 pass and supports the tooling half with "`tooling` has its run after T034", which that block denies; it then defers only "the four packages'" runs to T019 to T024, although PLAN.md:204 maps SC10's tooling clause to T024/AC3 as well. The browser-config clause is genuinely fixed (record lines 146-148; 8 + 2 + 1 = 11 tests), so the defect is the pass's scope, not the run.
  fix: In the review, mark SC10's wave-1 share as the browser-config clause only (T004/AC3, T032/AC4) and drop the T034 setup block as checkpoint evidence; alternatively narrow T036/AC1's text to the browser-config clause, as the review itself suggests, so the wave-1 pass is not written against a clause the files cannot show. The checkpoint blocks stay with T019 to T024 (T024/AC3 for `tooling`).
  source: wave-1.cycle2.panel.deepseek.md

- low / criterion — T005 interface contract, check scripts (T037 acceptance 1's replacement and T037 interface contract)
  evidence: `package.json:12`; `.project/tasks/T005-ci-workflow.md:46`; `.project/tasks/T037-check-targets-replaces-t002-verify.md:43`; `AGENTS.md:207-208`; `.project/review/wave-1.cycle2.md:76, 243`
  found: Both contracts write the one target list as `nx run-many -t typecheck lint test test-browser test-mods overlap`; `package.json:12` runs `nx run-many -t typecheck lint test test-browser test-mods overlap public-paths`. The canonical review marks T005/IF1 ✅ and T037/IF1 met, calling the omission a warning for the contract text, but the text is a written interface contract and the file does not match it at the review base (AGENTS.md:207 was updated, the two task contracts were not).
  fix: Update the check-scripts contract in T005, T037 and PLAN (and T023's copy) to name `public-paths` in the one list, in the same change that appended it to `check:targets`, so `AGENTS.md:207-208` and `package.json:12` agree with the contract; do not record IF1 as met against the old wording.
  source: wave-1.cycle2.panel.deepseek.md

- low / criterion — Mutation record contract (T036 acceptance 3; T032 interface contract; T025 acceptance 3's line shapes)
  evidence: `docs/records/mutation/calculus.md:121-125`; `.project/tasks/T036-fix-wave-1-cycle-1.md:58`; `.project/tasks/T032-calculus-chromium-proof-and-survivors.md:99`; `.project/review/wave-1.cycle2.md:169`
  found: The block "Browser Mode config, rerun after T032" still carries `- chromium-only test: not in the initial test run. The run reports 10 tests ...` and `- counts for SC10: no`. The contract says a Browser Mode block carries `- chromium-only test: <test file> passed in the initial test run`, reading `pending` until the run is read; it defines no shape for a read run that does not count, so the record remains out of contract. The canonical review warns and passes on the reading that the line applies only to the counting browser run, which the contract text does not say.
  fix: Either add the non-counting form to the contract (for example allow `- chromium-only test: not in the initial test run` beside `pending` and the passed line, with the reason on the `- counts for SC10:` line) or rewrite that block's note so every `- chromium-only test:` line in the record is one of the two contracted shapes.
  source: wave-1.cycle2.panel.deepseek.md

## Conflicts

- none

## By family

# Panel — wave 1, cycle 2

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free
- Depth: full

## Findings

### F1
- Severity: medium
- Kind: criterion
- Criterion: INTENT SC10 (each of the four packages and `tooling` has a recorded StrykerJS run at its last checkpoint) and T036 acceptance 1
- Evidence: `.project/intent/INTENT.md:64-65`; `.project/tasks/T036-fix-wave-1-cycle-1.md:56`; `docs/records/mutation/tooling.md:8-9`; `.project/review/wave-1.cycle2.md:228`; `.project/plan/PLAN.md:204`
- Found: The first clause of SC10 has no committed evidence, and the review's evidence line for it is contradicted by the file it cites. `docs/records/mutation/tooling.md:8` says of the only recorded `tooling` block: "It is not a checkpoint run; its survivors are listed here and their dispositions come in T024's last-checkpoint block." No calculus run is a checkpoint run either (T032/T036 are reruns of the setup runs). The canonical review marks SC10 pass and supports the tooling half with "`tooling` has its run after T034", which that block denies; it then defers only "the four packages'" runs to T019 to T024, although PLAN.md:204 maps SC10's tooling clause to T024/AC3 as well. The browser-config clause is genuinely fixed (record lines 146-148; 8 + 2 + 1 = 11 tests), so the defect is the pass's scope, not the run.
- Fix direction: In the review, mark SC10's wave-1 share as the browser-config clause only (T004/AC3, T032/AC4) and drop the T034 setup block as checkpoint evidence; alternatively narrow T036/AC1's text to the browser-config clause, as the review itself suggests, so the wave-1 pass is not written against a clause the files cannot show. The checkpoint blocks stay with T019 to T024 (T024/AC3 for `tooling`).

### F2
- Severity: low
- Kind: criterion
- Criterion: T005 interface contract, check scripts (T037 acceptance 1's replacement and T037 interface contract)
- Evidence: `package.json:12`; `.project/tasks/T005-ci-workflow.md:46`; `.project/tasks/T037-check-targets-replaces-t002-verify.md:43`; `AGENTS.md:207-208`; `.project/review/wave-1.cycle2.md:76, 243`
- Found: Both contracts write the one target list as `nx run-many -t typecheck lint test test-browser test-mods overlap`; `package.json:12` runs `nx run-many -t typecheck lint test test-browser test-mods overlap public-paths`. The canonical review marks T005/IF1 ✅ and T037/IF1 met, calling the omission a warning for the contract text, but the text is a written interface contract and the file does not match it at the review base (AGENTS.md:207 was updated, the two task contracts were not).
- Fix direction: Update the check-scripts contract in T005, T037 and PLAN (and T023's copy) to name `public-paths` in the one list, in the same change that appended it to `check:targets`, so `AGENTS.md:207-208` and `package.json:12` agree with the contract; do not record IF1 as met against the old wording.

### F3
- Severity: low
- Kind: criterion
- Criterion: Mutation record contract (T036 acceptance 3; T032 interface contract; T025 acceptance 3's line shapes)
- Evidence: `docs/records/mutation/calculus.md:121-125`; `.project/tasks/T036-fix-wave-1-cycle-1.md:58`; `.project/tasks/T032-calculus-chromium-proof-and-survivors.md:99`; `.project/review/wave-1.cycle2.md:169`
- Found: The block "Browser Mode config, rerun after T032" still carries `- chromium-only test: not in the initial test run. The run reports 10 tests ...` and `- counts for SC10: no`. The contract says a Browser Mode block carries `- chromium-only test: <test file> passed in the initial test run`, reading `pending` until the run is read; it defines no shape for a read run that does not count, so the record remains out of contract. The canonical review warns and passes on the reading that the line applies only to the counting browser run, which the contract text does not say.
- Fix direction: Either add the non-counting form to the contract (for example allow `- chromium-only test: not in the initial test run` beside `pending` and the passed line, with the reason on the `- counts for SC10:` line) or rewrite that block's note so every `- chromium-only test:` line in the record is one of the two contracted shapes.

## Summary

The cycle 2 canonical review is right about the substance of both repairs: `packages/calculus/stryker.browser.config.json:4-7` sets `"related": false` inside `vitest`; the third Browser Mode block (`docs/records/mutation/calculus.md:127-148`) carries run, commit, result, longest job, score, the four counts, `survivors: none` and the exact passed `- chromium-only test:` line; and the 11-test count is consistent with the three browser test files (builders 8, skip 2, chromium-only 1), so the Chromium-only proof is real this time. T037 is also clean: `package.json` is unchanged by its landing, `check:targets` holds `test-browser` and `check` starts with `npm run check:targets`, AGENTS.md:207 names the script, and the eleven `sourceTag` rows, the `pkg:notation` row and the exact pins are all present. The review passes too easily on two written texts, though: SC10's first clause is marked pass while the only tooling run is the block that calls itself "not a checkpoint run", and the check-scripts contract still omits `public-paths`, which `check:targets` runs. The old non-counting browser block's `- chromium-only test:` line is also still a shape the contract does not define. The unit-less `- longest job: 0.7` in `docs/records/ci/first-run.md:28` remains unfixed from cycle 1 and is carried only as a warning.
