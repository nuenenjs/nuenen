# Plan panel

Mode: detected
Families: deepseek
Actionable: 1
Warnings: 6
Conflicts: 0

## Actionable

- high / criterion — T033 / acceptance 4 (SC12), and T023 / acceptance 4
  evidence: .project/tasks/T033-check-workflow-task-output.md:93
  found: SC12's new proof is the pushed run's two left-out reason lines and the four `test-mods` exit codes, which T033 acceptance 4 and T023 acceptance 4 require in the records, but no Verify reads them. T033's Verify greps only the workflow token, the old run's address, the review heading and the local `tooling` run, so it passes before the appended block exists. T025's Verify (.project/tasks/T025-milestone-reviews.md:55) checks `- result: success`, the launch line and the chromium-only line only. A block filled with `- result: success` alone closes the milestone while SC12's "its log names each store-dependent target and how it was handled" stays unproven — the exact evidence the wave 1 review blocked on.
  fix: put the post-fill check where it runs after the fill: add to T025's Verify greps for `^- left out: ` holding both `tooling:test` and `tooling:overlap` with their reason and `^- test-mods: ` holding the four `exit 0` lines in `docs/records/ci/first-run.md` and `docs/records/check-replay.md`; name the same check in T033 acceptance 4 and T023 acceptance 4.
  source: PLAN-PANEL-deepseek.md

## Warnings

- medium / criterion — T031 / acceptance 1 (landed Verify) against T032 / acceptance 4
  evidence: .project/tasks/T031-record-calculus-mutation-runs.md:70
  found: T032 appends `- run: pending` blocks to `docs/records/mutation/calculus.md` (.project/tasks/T032-calculus-chromium-proof-and-survivors.md:64), the file it shares with landed T031, whose Verify is `! rg -q 'pending' docs/records/mutation/calculus.md`. T019 declares `supersedes: [T031]` (.project/tasks/T019-calculus-docs-and-mutation.md:6) for exactly this edit and says why in acceptance 6; T032 makes the same edit with no supersession, so a landed task's Verify fails against a shared file with no recorded reason.
  fix: add `supersedes: [T031]` to T032's frontmatter and an acceptance item that it supersedes T031's no-pending Verify while keeping the runs, the 14.29 score and the lineage T031 proved, as T019 acceptance 6 does.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — T032 / Interface contract, mutation record (INTENT C6 line) and acceptance 4
  evidence: docs/records/mutation/calculus.md:55
  found: the CI record contract says each line the acceptance criteria name is "quoted from the run's log or report artifact" (T032:79), but the chromium-only line has no quotable source: the first browser run's own record reports its initial test run only as "3 s with 3323 ms of overhead", with no test file named, and C6 deliberately reads no launch line from the log. T032 acceptance 4 and PLAN:52 therefore ask for a line whose evidence is undefined — the same defect that made the launch line uncountable, one level down.
  fix: say in T032's Approach and in the contract that the line is derived, not quoted (the browser config includes `src/**/*.test.ts`, the file passes only in Chromium, and the run's own report reads the initial test run succeeded), or require the run's HTML report artifact to name the test and quote that line instead.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — PLAN / CI evidence item 3 (PLAN.md:39), T034 / acceptance 2
  evidence: .project/tasks/T034-stryker-keep-type-checks.md:48
  found: T034's post-landing criterion — a `mutate.yml` run of `tools/mod-types-hash.ts` whose initial test run passes — is recorded as a Log line only. No CI record holds `- run:`/`- result: success`, PLAN's CI evidence table has no row for T034, and T034's Verify checks only the config key. If the fix does not work, nothing fails until T024's wave-8 run, and PLAN's own rule that a criterion counts only from a record reading `- result: success` is not met for the change the `tooling` checkpoint depends on.
  fix: give T034 a `docs/records/mutation/tooling.md` block (or a `docs/records/ci/` record) reading `pending`, add it to PLAN's CI evidence table so T025's sweep reads it, and add an acceptance/Verify line that reads the filled block.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — T023 / Interface contract (check workflow) and AGENTS.md, Nx workspace
  evidence: AGENTS.md:215
  found: AGENTS.md still states that each project job runs `npm run check:targets -- -c ci --projects=<project>`. T033 changes that step (.project/tasks/T033-check-workflow-task-output.md:36) and T023 replaces it with `node tools/check-replay.ts ci --projects=<project>` (T023:37, 45), and neither task lists AGENTS.md in `files`, so at T023's landing the repository's rule text contradicts the workflow. Every earlier workflow change updated that bullet (T005 acceptance 4, T026 acceptance 5).
  fix: add AGENTS.md to T033's and T023's `files` and update the bullet in the same change, naming `--output-style=static` and the `tools/check-replay.ts ci` step, so the rule text and the workflow move together.
  source: PLAN-PANEL-deepseek.md

- low / criterion — T032 / acceptance 2 and 3
  evidence: .project/tasks/T032-calculus-chromium-proof-and-survivors.md:106
  found: the Verify proves neither acceptance 2's per-survivor Log record nor acceptance 3's repair. It greps the chromium-only file, its node-config mention, a `- chromium-only test: ` line that still reads `pending`, one run address (46517052032) and the full SHA, and passes with no disposition for the 12 survivors, no 46517044842 address, no `- longest job:` in minutes, no dispatch command as run, and no C6 sentence in the opening paragraph.
  fix: extend the Verify with the second run address, a count of the `- longest job:` lines in minutes, a count of the twelve disposition lines, and a grep for the C6 sentence; keep the pending-line check out of it, since the appended blocks land reading `pending`.
  source: PLAN-PANEL-deepseek.md

- low / criterion — T032 / acceptance 1 and 2 (`calculus`'s typecheck)
  evidence: packages/calculus/tsconfig.json:4
  found: the suggested Chromium-only assertion, `navigator.userAgentData`, is not declared in TypeScript's DOM lib, and the package compiles with `"lib": ["es2025", "dom"]` and `"types": []`. The new test file under `src/` would fail `typecheck`, which T032's own Verify and landed T002's Verify both run, so acceptance 1's file cannot land as the Approach describes it.
  fix: name the shape in the task — assert through a locally declared type or cast, such as `(navigator as { userAgentData?: { brands: readonly { brand: string }[] } }).userAgentData` — or choose a fact the DOM lib declares.
  source: PLAN-PANEL-deepseek.md

## Conflicts

- none

## By family

# Plan panel — deepseek

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free

## Findings

### F1
- Severity: high
- Kind: criterion
- Criterion: T033 / acceptance 4 (SC12), and T023 / acceptance 4
- Evidence: .project/tasks/T033-check-workflow-task-output.md:93
- Found: SC12's new proof is the pushed run's two left-out reason lines and the four `test-mods` exit codes, which T033 acceptance 4 and T023 acceptance 4 require in the records, but no Verify reads them. T033's Verify greps only the workflow token, the old run's address, the review heading and the local `tooling` run, so it passes before the appended block exists. T025's Verify (.project/tasks/T025-milestone-reviews.md:55) checks `- result: success`, the launch line and the chromium-only line only. A block filled with `- result: success` alone closes the milestone while SC12's "its log names each store-dependent target and how it was handled" stays unproven — the exact evidence the wave 1 review blocked on.
- Fix direction: put the post-fill check where it runs after the fill: add to T025's Verify greps for `^- left out: ` holding both `tooling:test` and `tooling:overlap` with their reason and `^- test-mods: ` holding the four `exit 0` lines in `docs/records/ci/first-run.md` and `docs/records/check-replay.md`; name the same check in T033 acceptance 4 and T023 acceptance 4.

### F2
- Severity: medium
- Kind: criterion
- Criterion: T031 / acceptance 1 (landed Verify) against T032 / acceptance 4
- Evidence: .project/tasks/T031-record-calculus-mutation-runs.md:70
- Found: T032 appends `- run: pending` blocks to `docs/records/mutation/calculus.md` (.project/tasks/T032-calculus-chromium-proof-and-survivors.md:64), the file it shares with landed T031, whose Verify is `! rg -q 'pending' docs/records/mutation/calculus.md`. T019 declares `supersedes: [T031]` (.project/tasks/T019-calculus-docs-and-mutation.md:6) for exactly this edit and says why in acceptance 6; T032 makes the same edit with no supersession, so a landed task's Verify fails against a shared file with no recorded reason.
- Fix direction: add `supersedes: [T031]` to T032's frontmatter and an acceptance item that it supersedes T031's no-pending Verify while keeping the runs, the 14.29 score and the lineage T031 proved, as T019 acceptance 6 does.

### F3
- Severity: medium
- Kind: criterion
- Criterion: T032 / Interface contract, mutation record (INTENT C6 line) and acceptance 4
- Evidence: docs/records/mutation/calculus.md:55
- Found: the CI record contract says each line the acceptance criteria name is "quoted from the run's log or report artifact" (T032:79), but the chromium-only line has no quotable source: the first browser run's own record reports its initial test run only as "3 s with 3323 ms of overhead", with no test file named, and C6 deliberately reads no launch line from the log. T032 acceptance 4 and PLAN:52 therefore ask for a line whose evidence is undefined — the same defect that made the launch line uncountable, one level down.
- Fix direction: say in T032's Approach and in the contract that the line is derived, not quoted (the browser config includes `src/**/*.test.ts`, the file passes only in Chromium, and the run's own report reads the initial test run succeeded), or require the run's HTML report artifact to name the test and quote that line instead.

### F4
- Severity: medium
- Kind: criterion
- Criterion: PLAN / CI evidence item 3 (PLAN.md:39), T034 / acceptance 2
- Evidence: .project/tasks/T034-stryker-keep-type-checks.md:48
- Found: T034's post-landing criterion — a `mutate.yml` run of `tools/mod-types-hash.ts` whose initial test run passes — is recorded as a Log line only. No CI record holds `- run:`/`- result: success`, PLAN's CI evidence table has no row for T034, and T034's Verify checks only the config key. If the fix does not work, nothing fails until T024's wave-8 run, and PLAN's own rule that a criterion counts only from a record reading `- result: success` is not met for the change the `tooling` checkpoint depends on.
- Fix direction: give T034 a `docs/records/mutation/tooling.md` block (or a `docs/records/ci/` record) reading `pending`, add it to PLAN's CI evidence table so T025's sweep reads it, and add an acceptance/Verify line that reads the filled block.

### F5
- Severity: medium
- Kind: criterion
- Criterion: T023 / Interface contract (check workflow) and AGENTS.md, Nx workspace
- Evidence: AGENTS.md:215
- Found: AGENTS.md still states that each project job runs `npm run check:targets -- -c ci --projects=<project>`. T033 changes that step (.project/tasks/T033-check-workflow-task-output.md:36) and T023 replaces it with `node tools/check-replay.ts ci --projects=<project>` (T023:37, 45), and neither task lists AGENTS.md in `files`, so at T023's landing the repository's rule text contradicts the workflow. Every earlier workflow change updated that bullet (T005 acceptance 4, T026 acceptance 5).
- Fix direction: add AGENTS.md to T033's and T023's `files` and update the bullet in the same change, naming `--output-style=static` and the `tools/check-replay.ts ci` step, so the rule text and the workflow move together.

### F6
- Severity: low
- Kind: criterion
- Criterion: T032 / acceptance 2 and 3
- Evidence: .project/tasks/T032-calculus-chromium-proof-and-survivors.md:106
- Found: the Verify proves neither acceptance 2's per-survivor Log record nor acceptance 3's repair. It greps the chromium-only file, its node-config mention, a `- chromium-only test: ` line that still reads `pending`, one run address (46517052032) and the full SHA, and passes with no disposition for the 12 survivors, no 46517044842 address, no `- longest job:` in minutes, no dispatch command as run, and no C6 sentence in the opening paragraph.
- Fix direction: extend the Verify with the second run address, a count of the `- longest job:` lines in minutes, a count of the twelve disposition lines, and a grep for the C6 sentence; keep the pending-line check out of it, since the appended blocks land reading `pending`.

### F7
- Severity: low
- Kind: criterion
- Criterion: T032 / acceptance 1 and 2 (`calculus`'s typecheck)
- Evidence: packages/calculus/tsconfig.json:4
- Found: the suggested Chromium-only assertion, `navigator.userAgentData`, is not declared in TypeScript's DOM lib, and the package compiles with `"lib": ["es2025", "dom"]` and `"types": []`. The new test file under `src/` would fail `typecheck`, which T032's own Verify and landed T002's Verify both run, so acceptance 1's file cannot land as the Approach describes it.
- Fix direction: name the shape in the task — assert through a locally declared type or cast, such as `(navigator as { userAgentData?: { brands: readonly { brand: string }[] } }).userAgentData` — or choose a fact the DOM lib declares.

## Summary

The repair answers all three blocking items of the wave 1 review and every part of C6: T032 adds the Chromium-only test, kills the twelve survivors and repairs the mutation record, T033 makes the workflow print task output and the `test-mods` exit codes and repairs the first-run record, T034 unblocks the `tooling` mutation run, and the T019 to T025 contract text now carries the chromium-only line instead of a launch line, with the one remaining launch-line reference confined to the historical browser block that is marked as not counting. The one high finding is that SC12's new evidence — the two left-out reason lines and the four exit codes in the pushed run — is required by T033 and T023 but read by no Verify, including T025's, so a record filled with only `- result: success` would close the milestone on unproven evidence. The mediums are a missing supersession for T031's no-pending Verify, an unquotable chromium-only record line, T034's CI criterion with no CI record, and AGENTS.md's stale workflow command; the two lows are T032's thin Verify and the `navigator.userAgentData` typecheck risk.
