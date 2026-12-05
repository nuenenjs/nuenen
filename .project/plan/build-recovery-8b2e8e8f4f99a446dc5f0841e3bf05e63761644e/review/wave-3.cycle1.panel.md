# Wave panel

Mode: detected
Wave: 3
Cycle: 1
Families: deepseek
Actionable: 0
Warnings: 2
Conflicts: 0

## Actionable

- none

## Warnings

- low / criterion — T008 interface contract, `substitute` (IF1)
  evidence: .project/review/wave-3.cycle1.md:29
  found: The T008 section's own IF1 bullet (line 14) is ❌ — `substitute` under a quantifier can rename a dummy onto a logical constant's name and capture it (`packages/calculus/src/index.ts:268-287`) — yet the section's "Contract violations (blocking)" list reads `none` (line 29), so the review's summary passes the interface contracts while its evidence records one failing. Nothing in the code contradicts the ❌: `constants.test.ts:112-133` pins the captured `forall('i1', ..., atMost(variable('i1'), add(variable('i'), constant('i1'))))`.
  fix: list the IF1 failure under the blocking contract violations with the AC1 finding's fix (add the names of the constants occurring in the range, the term and the mapped values to the `taken` set given to `freshName` in the quantifier case of `substitute`), or reword the section to say it lists only violations the AC findings do not already name and remove the ❌ IF1 bullet.
  source: wave-3.cycle1.panel.deepseek.md

- low / preference — T009 acceptance 4 and T008 acceptance 4, the `path:line` evidence the review cites for them
  evidence: packages/smt/src/z3-adapter.ts:121
  found: `z3-adapter.ts` is 121 lines, but the review cites `156-215` (AC4), `166-177` (`readModel`), `195` (the per-decision `solver.set('timeout', …)`) and `217-224` (`stop`); each is the real position plus 137, the length of `packages/smt/src/index.ts`, and the real lines are 19-27, 29-40, 58 and 80-87. The post-watchdog citation `188-204` is likewise `51-53`/`62-67` plus 137. The same drift hits the calculus test file: `constants.test.ts` is 134 lines, and the review cites `363-373`, `392-399` and `401-422` for what is at 75-83, 103-110 and 112-133. The substance is right at the real lines, but a coder following the report lands past EOF.
  fix: re-cite the adapter and `constants.test.ts` positions at the review base before the fixer uses them; the substance of each bullet can stand.
  source: wave-3.cycle1.panel.deepseek.md

## Conflicts

- none

## By family

# Panel — wave 3, cycle 1

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free
- Depth: full

## Findings

### F1
- Severity: low
- Kind: criterion
- Criterion: T008 interface contract, `substitute` (IF1)
- Evidence: .project/review/wave-3.cycle1.md:29
- Found: The T008 section's own IF1 bullet (line 14) is ❌ — `substitute` under a quantifier can rename a dummy onto a logical constant's name and capture it (`packages/calculus/src/index.ts:268-287`) — yet the section's "Contract violations (blocking)" list reads `none` (line 29), so the review's summary passes the interface contracts while its evidence records one failing. Nothing in the code contradicts the ❌: `constants.test.ts:112-133` pins the captured `forall('i1', ..., atMost(variable('i1'), add(variable('i'), constant('i1'))))`.
- Fix direction: list the IF1 failure under the blocking contract violations with the AC1 finding's fix (add the names of the constants occurring in the range, the term and the mapped values to the `taken` set given to `freshName` in the quantifier case of `substitute`), or reword the section to say it lists only violations the AC findings do not already name and remove the ❌ IF1 bullet.

### F2
- Severity: low
- Kind: preference
- Criterion: T009 acceptance 4 and T008 acceptance 4, the `path:line` evidence the review cites for them
- Evidence: packages/smt/src/z3-adapter.ts:121
- Found: `z3-adapter.ts` is 121 lines, but the review cites `156-215` (AC4), `166-177` (`readModel`), `195` (the per-decision `solver.set('timeout', …)`) and `217-224` (`stop`); each is the real position plus 137, the length of `packages/smt/src/index.ts`, and the real lines are 19-27, 29-40, 58 and 80-87. The post-watchdog citation `188-204` is likewise `51-53`/`62-67` plus 137. The same drift hits the calculus test file: `constants.test.ts` is 134 lines, and the review cites `363-373`, `392-399` and `401-422` for what is at 75-83, 103-110 and 112-133. The substance is right at the real lines, but a coder following the report lands past EOF.
- Fix direction: re-cite the adapter and `constants.test.ts` positions at the review base before the fixer uses them; the substance of each bullet can stand.

## Summary

T009's four acceptance criteria and four interface contracts hold at the landed files: `packages/smt` carries the one `pkg:smt` tag with `typecheck`, `test`, `test-browser` and an inferred `lint`; `emit.test.ts` asserts the full text for every core form; `z3-adapter.test.ts` settles two decisions requested together, reads back `{ x: -3n, done: true }`, sets the timeout on each decision, shows `unsat`, `sat` with a model, `unknown` with reason `timeout`, and the double `dispose`, with the watchdog test last; and the adapter follows the spike record's high-level route, loads z3 by dynamic import on its first decision, chains decisions, and calls `killThreads` from both the watchdog and `dispose`. On the lifecycle the brief asks about, the adapter answers `unknown` with reason `watchdog` for every decision after a watchdog stop (`z3-adapter.ts:51-53`, `62-67`), which the decided lifecycle in `.project/SYNTHESIS.md:185-190` does not address; I agree with the canonical review that this is a narrowing to record before T016, not an acceptance failure, because the T009 Log's 27-run measurement justifies it and no result path turns it into proved. T008's AC2 division signs (both E4 cases, exact divide, divisor 0), AC5 `cand`/`cor` definedness and evaluation, AC3 narrowing obligation at 0, 10, -1 and 11 with the widening case, and AC1 quantifier and empty-range read-backs all match the criteria as written, so the only product defect I found is the canonical blocker; the two findings above are record defects in the review, not the product. The CI runs the review cites are external to the checkout, so I checked the landed files and tests rather than re-running them.
