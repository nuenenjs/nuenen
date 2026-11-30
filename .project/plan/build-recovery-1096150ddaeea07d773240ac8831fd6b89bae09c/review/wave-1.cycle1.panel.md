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

- medium / criterion — T005 / acceptance 1 (SC12)
  evidence: .project/tasks/T005-ci-workflow.md:56, :88-110; .project/review/wave-1.cycle1.md:147-150, :327-335
  found: The canonical review passes T005/AC1 on the `ci` echo commands and the coder's Log, but the orchestrator Verify entry it treats as the evidence prints only `NX 5 tasks: 5 succeeded, 3 cached`, the `nx run-many` line and `Re-run with --output-style=static to inline logs`; it does not name `tooling:test` and `tooling:overlap` with their reasons or show the four `claude plugin` commands. The coder's Log (`:77`) says the reason lines were printed, but the canonical review's own SC12 measurement of run 46516031867 found the same Nx call prints only `nx run tooling:test:ci` and `nx run tooling:overlap:ci`, with no reason text. The local Verify is the same `nx run-many` call, so AC1's "its log names ... each with its reason" is not demonstrated by the evidence the canonical review uses, and the T005/AC1 pass is inconsistent with the T005/AC6 failure.
  fix: Treat T005/AC1 as failing on the log clause, or amend it to cite a direct `nx run tooling:test:ci`/`overlap:ci` log; apply the AC6 fix (`--output-style=stream` or `static` on the `check:targets` call) so the reason lines appear in the local Verify and the check run; record the four `test-mods` commands from a non-cached run.
  source: wave-1.cycle1.panel.deepseek.md

- medium / criterion — T030 / acceptance 3
  evidence: .project/tasks/T030-retire-stale-nx-native-cache-entry.md:79-80, :86, :118-127; .project/review/wave-1.cycle1.md:265-283
  found: AC3 requires the Verify to run an Nx command after a second `npm ci` "while an Nx daemon started before it is still alive" and a third `npm ci`. The Verify command starts no holder; the coder's Log records that the Nx daemon exits during `npm ci`, so the Verify cannot exercise the condition. The held-process proof is the coder's scratch `t030-held-proof.ts` (`:121-125`), not the Verify. The canonical review warns but passes "on the Verify the criterion names"; the criterion as written is not met by the recorded evidence.
  fix: Add the holder process to the Verify (load the binding through Nx in a child that stays alive, then `npm ci`, `nx show projects`, `npm ci`) and record its output; or narrow AC3 to the condition the Verify can show and name the live-daemon proof as a separate evidence item in the task.
  source: wave-1.cycle1.panel.deepseek.md

- low / criterion — T005 / acceptance 6 (SC12)
  evidence: .project/tasks/T005-ci-workflow.md:61; docs/records/ci/first-run.md:36-37; .project/review/wave-1.cycle1.md:166-174
  found: AC6 requires the CI record to state "`packages/calculus/src/skip.test.ts` passing in `calculus:test-browser`". The record's `browser launch:` line says `calculus:test-browser` passed and the launch is inferred, but it never names `packages/calculus/src/skip.test.ts` or the `browser (chromium)` project. The canonical review's AC6 finding and fix cover the missing launch line and the left-out lines, and its suggested line names `src/skip.test.ts`, but the record still needs that line explicitly; a fix that adds only the launch line without the test name would leave the second half of AC6 unrecorded.
  fix: Add the `skip.test.ts` pass to the record (the same line that quotes Vitest's `browser (chromium)` launch for that file), and make the fix's checklist name both halves of AC6.
  source: wave-1.cycle1.panel.deepseek.md

- low / criterion — T002 / acceptance 1 (SC3)
  evidence: .project/tasks/T002-workspace-and-calculus.md:55, :78; .project/review/wave-1.cycle1.md:62-65
  found: T002/AC1 says "`npm exec -- nx show project calculus` lists ... and the project carries the one tag `pkg:calculus`". The command lists five tags: `pkg:calculus` plus `npm:public`, `npm:dijkstra`, `npm:weakest-precondition` and `npm:predicate-transformer`, which Nx derives from `package.json`; the task's own Log records this. The canonical review warns and passes on the `project.json` reading, but the acceptance wording is not what the named command shows.
  fix: Tighten T002/AC1 to "`project.json` carries the one `pkg:` tag" or "the only `pkg:` tag is `pkg:calculus`". This is a wording fix, not a product change.
  source: wave-1.cycle1.panel.deepseek.md

- low / criterion — T003 / acceptance 2 (SC11)
  evidence: .project/tasks/T003-docs-audit-fixes.md:50; tracker/composition/map.md:96; .project/review/wave-1.cycle1.md:90-93
  found: T003/AC2 says the map's ticket 16 line "ends with" "(renamed `nuenen` by ticket 27)". The line ends with "Confirmed by Lars."; the parenthesis follows the command. The canonical review warns and passes on the parenthesis's position, but the acceptance wording is false as written.
  fix: Change T003/AC2 to "the ticket 16 line names ..." rather than "ends with". This is a wording fix, not a product change.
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
- Review base: 47e1141b414ca4fe755b7ebae54a327b6b33e5f3
- Tasks reviewed: 11
- Findings: 5
- Canonical review: .project/review/wave-1.cycle1.md

## Findings

### F1
- Severity: medium
- Kind: criterion
- Criterion: T005 / acceptance 1 (SC12)
- Evidence: .project/tasks/T005-ci-workflow.md:56, :88-110; .project/review/wave-1.cycle1.md:147-150, :327-335
- Found: The canonical review passes T005/AC1 on the `ci` echo commands and the coder's Log, but the orchestrator Verify entry it treats as the evidence prints only `NX 5 tasks: 5 succeeded, 3 cached`, the `nx run-many` line and `Re-run with --output-style=static to inline logs`; it does not name `tooling:test` and `tooling:overlap` with their reasons or show the four `claude plugin` commands. The coder's Log (`:77`) says the reason lines were printed, but the canonical review's own SC12 measurement of run 46516031867 found the same Nx call prints only `nx run tooling:test:ci` and `nx run tooling:overlap:ci`, with no reason text. The local Verify is the same `nx run-many` call, so AC1's "its log names ... each with its reason" is not demonstrated by the evidence the canonical review uses, and the T005/AC1 pass is inconsistent with the T005/AC6 failure.
- Fix direction: Treat T005/AC1 as failing on the log clause, or amend it to cite a direct `nx run tooling:test:ci`/`overlap:ci` log; apply the AC6 fix (`--output-style=stream` or `static` on the `check:targets` call) so the reason lines appear in the local Verify and the check run; record the four `test-mods` commands from a non-cached run.

### F2
- Severity: medium
- Kind: criterion
- Criterion: T030 / acceptance 3
- Evidence: .project/tasks/T030-retire-stale-nx-native-cache-entry.md:79-80, :86, :118-127; .project/review/wave-1.cycle1.md:265-283
- Found: AC3 requires the Verify to run an Nx command after a second `npm ci` "while an Nx daemon started before it is still alive" and a third `npm ci`. The Verify command starts no holder; the coder's Log records that the Nx daemon exits during `npm ci`, so the Verify cannot exercise the condition. The held-process proof is the coder's scratch `t030-held-proof.ts` (`:121-125`), not the Verify. The canonical review warns but passes "on the Verify the criterion names"; the criterion as written is not met by the recorded evidence.
- Fix direction: Add the holder process to the Verify (load the binding through Nx in a child that stays alive, then `npm ci`, `nx show projects`, `npm ci`) and record its output; or narrow AC3 to the condition the Verify can show and name the live-daemon proof as a separate evidence item in the task.

### F3
- Severity: low
- Kind: criterion
- Criterion: T005 / acceptance 6 (SC12)
- Evidence: .project/tasks/T005-ci-workflow.md:61; docs/records/ci/first-run.md:36-37; .project/review/wave-1.cycle1.md:166-174
- Found: AC6 requires the CI record to state "`packages/calculus/src/skip.test.ts` passing in `calculus:test-browser`". The record's `browser launch:` line says `calculus:test-browser` passed and the launch is inferred, but it never names `packages/calculus/src/skip.test.ts` or the `browser (chromium)` project. The canonical review's AC6 finding and fix cover the missing launch line and the left-out lines, and its suggested line names `src/skip.test.ts`, but the record still needs that line explicitly; a fix that adds only the launch line without the test name would leave the second half of AC6 unrecorded.
- Fix direction: Add the `skip.test.ts` pass to the record (the same line that quotes Vitest's `browser (chromium)` launch for that file), and make the fix's checklist name both halves of AC6.

### F4
- Severity: low
- Kind: criterion
- Criterion: T002 / acceptance 1 (SC3)
- Evidence: .project/tasks/T002-workspace-and-calculus.md:55, :78; .project/review/wave-1.cycle1.md:62-65
- Found: T002/AC1 says "`npm exec -- nx show project calculus` lists ... and the project carries the one tag `pkg:calculus`". The command lists five tags: `pkg:calculus` plus `npm:public`, `npm:dijkstra`, `npm:weakest-precondition` and `npm:predicate-transformer`, which Nx derives from `package.json`; the task's own Log records this. The canonical review warns and passes on the `project.json` reading, but the acceptance wording is not what the named command shows.
- Fix direction: Tighten T002/AC1 to "`project.json` carries the one `pkg:` tag" or "the only `pkg:` tag is `pkg:calculus`". This is a wording fix, not a product change.

### F5
- Severity: low
- Kind: criterion
- Criterion: T003 / acceptance 2 (SC11)
- Evidence: .project/tasks/T003-docs-audit-fixes.md:50; tracker/composition/map.md:96; .project/review/wave-1.cycle1.md:90-93
- Found: T003/AC2 says the map's ticket 16 line "ends with" "(renamed `nuenen` by ticket 27)". The line ends with "Confirmed by Lars."; the parenthesis follows the command. The canonical review warns and passes on the parenthesis's position, but the acceptance wording is false as written.
- Fix direction: Change T003/AC2 to "the ticket 16 line names ..." rather than "ends with". This is a wording fix, not a product change.

## Summary

The canonical review's T004/AC3 and T005/AC6 findings are supported by the product records: the mutation record still carries template dispatch commands, run ids instead of addresses, short pre-rewrite SHAs, seconds instead of minutes, survivors without dispositions, and no quoted browser launch; the CI record still keeps the failed run, gives no `- commit:` or `- longest job:`, and does not quote the left-out reasons, the `test-mods` exit codes or the browser launch. This panel adds two evidence gaps that the canonical review's passes leave open: T005/AC1's "its log names ... each with its reason" is not shown by the orchestrator Verify (F1), and T030/AC3's live-daemon condition is only in the coder's scratch proof (F2). Two low-severity wording gaps (F4, F5) are the tag and map-line criteria the canonical review already warns about, and F3 records the `skip.test.ts` half of T005/AC6 that the fix's suggested line covers but the record does not yet state. The T004 browser-launch fix remains unmeasured: a Vitest reporter may not put a line in the log, so the next dispatch should be treated as the measurement, not as a formality.
