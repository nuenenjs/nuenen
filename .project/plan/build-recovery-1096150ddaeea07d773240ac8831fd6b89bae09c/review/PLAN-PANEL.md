# Plan panel

Mode: detected
Families: deepseek
Actionable: 1
Warnings: 6
Conflicts: 0

## Actionable

- high / criterion — SC2 / T024 / acceptance 1
  evidence: .project/tasks/T024-tooling-checkpoint.md:46
  found: AC1 requires the precondition record to name the test "that shows the child's shell tool stays blocked", but no such test exists for the wrapper SC2 describes: the closest cmdc test asserts only the `--permission-mode plan` argument (tools/cmdc-panel-child.test.ts:86), and the OpenCode test asserts the permission-config JSON (tools/opencode-panel-child.test.ts:135), not that a child shell call is refused. .project/SYNTHESIS.md:349 records that the cmdc probe child wrote through the shell while `write_file` was refused, and T024's Approach adds only non-zero-exit and stopped-child tests, so the shell-blocked half of SC2 is assumed rather than produced.
  fix: Add to T024's Approach and files an explicit test that a shell-tool call by the child is refused — for cmdc the case reproducing the probe, for OpenCode the config assertion promoted to a child-tool test — and name that test in AC1 and in the Verify.
  source: PLAN-PANEL-deepseek.md

## Warnings

- medium / criterion — SC9 / T023 / acceptance 1
  evidence: .project/plan/PLAN.md:185
  found: SC9's subject is `npm run check`, but the recorded evidence is a per-project `check:targets -- -c ci --projects=<project>` run twice (T023 AC1), a separate `format:check` job, and a local `nx run-many -t test overlap -p tooling` run. No task or record executes `npm run check` or `check:ci` as the composite script, and T023's own surface entry ("`npm run check` in the primary checkout", PLAN.md:137) is never walked through, so a failure of the composition itself is not observed.
  fix: Add one acceptance item and record line that runs `npm run check:ci` for one commit (one job, with `test-browser` sharded if it exceeds 15 minutes) and states its exit code; or amend T023 AC1 and PLAN.md's surface entry to say the evidence is the union of the workflow jobs plus the local store run.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — INTENT Scope: in (depConstraints from the design spec's table) / T002 / acceptance 3
  evidence: .project/tasks/T002-workspace-and-calculus.md:57
  found: AC3 demands "one depConstraints row per package of the design spec's dependency table", but the Approach (line 35) names only four rows (`calculus`, `smt`, `check`, `interpreter`) and omits the `lint-calculus` row that .project/ROADMAP.md:61 explicitly requires to name `notation`, plus the rows for `lang-typescript`, `contracts`, `testing`, `cli` and `notation` in tracker/composition/spec.md:374-386. The Verify only greps for the rule's name, so it cannot show that any row exists.
  fix: List every row in the Approach from the Dependencies table (`lint-calculus` → `pkg:lang-typescript`, `pkg:notation`) and add a Verify grep for the `lint-calculus` row and for one row per tag; or narrow AC3 to the four packages that exist and say the remaining rows follow the table.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — INTENT Scope: in / ROADMAP calculus scope (`cand` and `cor`) / T008 / acceptance 1–4
  evidence: .project/tasks/T008-expression-forms.md:42
  found: The interface contract exports `cand`, `cor` and `definedness`, and the Approach (line 29) states their left-to-right definedness rule, but none of AC1–AC4 tests them: the ACs cover quantifiers, division, subrange, constants and `evaluate` only. .project/ROADMAP.md:63 lists `cand` and `cor` in the calculus scope, so a builder element ships with no test of the one behaviour it exists for.
  fix: Add `packages/calculus/src/conditional.test.ts` (and its `files`/Verify entries) asserting, for example, that `definedness(cand(false, exactDivide(1n, 0n)))` is true and `definedness(cand(true, exactDivide(1n, 0n)))` is false, with the mirror for `cor`, and add it to a new acceptance item.
  source: PLAN-PANEL-deepseek.md

- low / criterion — T025 / acceptance 1–3 (N2 judgment)
  evidence: .project/tasks/T025-milestone-reviews.md:26
  found: N2's reviewer check appears only as an Approach bullet; the acceptance items require the N6 check to be stated (AC2) but not the N2 check, so the milestone can close without the record saying whether any code path turned a sampled, bounded, unknown or refused result into proved, or whether every proved result carries premises 1 and 2.
  fix: Add an acceptance item that the record states the code review found no path from sampled/bounded/unknown/refused to proved and that every proved result carries premises 1 and 2, and add it to the Verify.
  source: PLAN-PANEL-deepseek.md

- low / criterion — PLAN.md CI evidence table / workflow-reviews.md row
  evidence: .project/plan/PLAN.md:51
  found: The row lists `T005, T023` as the producers of `.project/records/workflow-reviews.md`, but T004 also changes `.github/workflows/mutate.yml` and its AC2 requires a filled workflow-review entry (T004's `files` include that record). A reviewer following the table would not look for T004's entry.
  fix: Add T004 to the row's producing-task list and name its mutate.yml change in the Run column.
  source: PLAN-PANEL-deepseek.md

- low / criterion — Wave 1 goal / docs-audit queue
  evidence: .project/plan/PLAN.md:62
  found: The Wave 1 goal says "the docs-audit queue is cleared alongside (T003)", but the queue note and T006 move row 2 to wave 7 (PLAN.md:228, 232), so wave 1 cannot clear the queue; a wave-1 review would look for a row no wave-1 task covers.
  fix: Say "the docs-audit queue except row 2, which T006 lands with the first ADR", and keep the queue table as the authority.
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
- Criterion: SC2 / T024 / acceptance 1
- Evidence: .project/tasks/T024-tooling-checkpoint.md:46
- Found: AC1 requires the precondition record to name the test "that shows the child's shell tool stays blocked", but no such test exists for the wrapper SC2 describes: the closest cmdc test asserts only the `--permission-mode plan` argument (tools/cmdc-panel-child.test.ts:86), and the OpenCode test asserts the permission-config JSON (tools/opencode-panel-child.test.ts:135), not that a child shell call is refused. .project/SYNTHESIS.md:349 records that the cmdc probe child wrote through the shell while `write_file` was refused, and T024's Approach adds only non-zero-exit and stopped-child tests, so the shell-blocked half of SC2 is assumed rather than produced.
- Fix direction: Add to T024's Approach and files an explicit test that a shell-tool call by the child is refused — for cmdc the case reproducing the probe, for OpenCode the config assertion promoted to a child-tool test — and name that test in AC1 and in the Verify.

### F2
- Severity: medium
- Kind: criterion
- Criterion: SC9 / T023 / acceptance 1
- Evidence: .project/plan/PLAN.md:185
- Found: SC9's subject is `npm run check`, but the recorded evidence is a per-project `check:targets -- -c ci --projects=<project>` run twice (T023 AC1), a separate `format:check` job, and a local `nx run-many -t test overlap -p tooling` run. No task or record executes `npm run check` or `check:ci` as the composite script, and T023's own surface entry ("`npm run check` in the primary checkout", PLAN.md:137) is never walked through, so a failure of the composition itself is not observed.
- Fix direction: Add one acceptance item and record line that runs `npm run check:ci` for one commit (one job, with `test-browser` sharded if it exceeds 15 minutes) and states its exit code; or amend T023 AC1 and PLAN.md's surface entry to say the evidence is the union of the workflow jobs plus the local store run.

### F3
- Severity: medium
- Kind: criterion
- Criterion: INTENT Scope: in (depConstraints from the design spec's table) / T002 / acceptance 3
- Evidence: .project/tasks/T002-workspace-and-calculus.md:57
- Found: AC3 demands "one depConstraints row per package of the design spec's dependency table", but the Approach (line 35) names only four rows (`calculus`, `smt`, `check`, `interpreter`) and omits the `lint-calculus` row that .project/ROADMAP.md:61 explicitly requires to name `notation`, plus the rows for `lang-typescript`, `contracts`, `testing`, `cli` and `notation` in tracker/composition/spec.md:374-386. The Verify only greps for the rule's name, so it cannot show that any row exists.
- Fix direction: List every row in the Approach from the Dependencies table (`lint-calculus` → `pkg:lang-typescript`, `pkg:notation`) and add a Verify grep for the `lint-calculus` row and for one row per tag; or narrow AC3 to the four packages that exist and say the remaining rows follow the table.

### F4
- Severity: medium
- Kind: criterion
- Criterion: INTENT Scope: in / ROADMAP calculus scope (`cand` and `cor`) / T008 / acceptance 1–4
- Evidence: .project/tasks/T008-expression-forms.md:42
- Found: The interface contract exports `cand`, `cor` and `definedness`, and the Approach (line 29) states their left-to-right definedness rule, but none of AC1–AC4 tests them: the ACs cover quantifiers, division, subrange, constants and `evaluate` only. .project/ROADMAP.md:63 lists `cand` and `cor` in the calculus scope, so a builder element ships with no test of the one behaviour it exists for.
- Fix direction: Add `packages/calculus/src/conditional.test.ts` (and its `files`/Verify entries) asserting, for example, that `definedness(cand(false, exactDivide(1n, 0n)))` is true and `definedness(cand(true, exactDivide(1n, 0n)))` is false, with the mirror for `cor`, and add it to a new acceptance item.

### F5
- Severity: low
- Kind: criterion
- Criterion: T025 / acceptance 1–3 (N2 judgment)
- Evidence: .project/tasks/T025-milestone-reviews.md:26
- Found: N2's reviewer check appears only as an Approach bullet; the acceptance items require the N6 check to be stated (AC2) but not the N2 check, so the milestone can close without the record saying whether any code path turned a sampled, bounded, unknown or refused result into proved, or whether every proved result carries premises 1 and 2.
- Fix direction: Add an acceptance item that the record states the code review found no path from sampled/bounded/unknown/refused to proved and that every proved result carries premises 1 and 2, and add it to the Verify.

### F6
- Severity: low
- Kind: criterion
- Criterion: PLAN.md CI evidence table / workflow-reviews.md row
- Evidence: .project/plan/PLAN.md:51
- Found: The row lists `T005, T023` as the producers of `.project/records/workflow-reviews.md`, but T004 also changes `.github/workflows/mutate.yml` and its AC2 requires a filled workflow-review entry (T004's `files` include that record). A reviewer following the table would not look for T004's entry.
- Fix direction: Add T004 to the row's producing-task list and name its mutate.yml change in the Run column.

### F7
- Severity: low
- Kind: criterion
- Criterion: Wave 1 goal / docs-audit queue
- Evidence: .project/plan/PLAN.md:62
- Found: The Wave 1 goal says "the docs-audit queue is cleared alongside (T003)", but the queue note and T006 move row 2 to wave 7 (PLAN.md:228, 232), so wave 1 cannot clear the queue; a wave-1 review would look for a row no wave-1 task covers.
- Fix direction: Say "the docs-audit queue except row 2, which T006 lands with the first ADR", and keep the queue table as the authority.

## Summary

The plan is thorough on criterion-to-task mapping and wave order, and its CI-record contract is unusually explicit. The main gap is SC2: T024's record is required to name a shell-blocked test that does not exist, and the cmdc wrapper's known shell risk is left undemonstrated. Secondary gaps are SC9's composite `npm run check` never being run as a command, T002's depConstraints rows being narrower than its own acceptance item and the roadmap's table, and `cand`/`cor` (plus `definedness`) shipping without an acceptance test. The remaining findings are low-severity bookkeeping: the N2 judgment has no acceptance line, the CI evidence table omits T004, and the Wave 1 goal overstates what T003 clears.
