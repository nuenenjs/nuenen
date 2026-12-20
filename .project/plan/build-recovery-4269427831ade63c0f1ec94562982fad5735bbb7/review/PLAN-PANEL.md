# Plan panel

Mode: detected
Families: deepseek
Actionable: 0
Warnings: 2
Conflicts: 0

## Actionable

- none

## Warnings

- low / preference — T041 / Approach, panel finding F2 bullet (`T041:34-36`), against T041's own note that T040 changes the implication test (`T041:41-42`)
  evidence: `.project/tasks/T041-fix-wave-4-cycle-1.md:35`; `.project/tasks/T041-fix-wave-4-cycle-1.md:41`; `.project/tasks/T040-fix-wave-4-cycle-1.md:62`; `.project/tasks/T040-fix-wave-4-cycle-1.md:63`
  found: The F2 bullet still names the departure as the emitted `(=> (> y 0) (distinct y 0))`. T041 runs after T040, and T040 changes that test's expected text to what the present emitter gives for the `cand`-joined `wp` while leaving `packages/smt/src/index.ts` alone (`T040:62-63`). So when T041 starts, `definedness.test.ts` pins the emitter's conditional rule over the `cand`-joined predicate, not the pre-T040 string; T041 itself says so two bullets later (`T041:41-42`). The brief therefore carries both the stale string and the correct note, and an implementer who takes line 35 as the expected text pins the wrong departure.
  fix: Reword the F2 bullet to describe the departure without the pre-T040 SMT-LIB text — the emitter still guards the consequent's definedness with the antecedent while `calculus` `definedness` conjoins both operands — or give the text as T040 leaves it and say it is the post-T040 form.
  source: PLAN-PANEL-deepseek.md

- low / preference — PLAN / "How waves run", the sentence "Waves 1, 6, 7 and 8 hold such chains" (`PLAN.md:21-23`)
  evidence: `.project/plan/PLAN.md:21`; `.project/plan/PLAN.md:190`; `.project/plan/PLAN.md:184`
  found: The paragraph enumerates the waves that hold same-wave `deps` chains as 1, 6, 7 and 8. Wave 12 now holds T040 → T041: the table gives T041 `deps: T011, T040` (`PLAN.md:190`), and the wave goal says "T041 then drops ..." (`PLAN.md:184`). Wave 12 is the live recovery wave, so the one paragraph that explains layered execution omits the chain the build is about to run. Execution still follows the `deps` field, so nothing is mis-scheduled; the prose is just stale.
  fix: Add wave 12 to the sentence's list and to the enumeration, as `T040 → T041`.
  source: PLAN-PANEL-deepseek.md

## Conflicts

- none

## By family

# Plan panel — deepseek
- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free

## Findings

### F1
- Severity: low
- Kind: preference
- Criterion: T041 / Approach, panel finding F2 bullet (`T041:34-36`), against T041's own note that T040 changes the implication test (`T041:41-42`)
- Evidence: `.project/tasks/T041-fix-wave-4-cycle-1.md:35`; `.project/tasks/T041-fix-wave-4-cycle-1.md:41`; `.project/tasks/T040-fix-wave-4-cycle-1.md:62`; `.project/tasks/T040-fix-wave-4-cycle-1.md:63`
- Found: The F2 bullet still names the departure as the emitted `(=> (> y 0) (distinct y 0))`. T041 runs after T040, and T040 changes that test's expected text to what the present emitter gives for the `cand`-joined `wp` while leaving `packages/smt/src/index.ts` alone (`T040:62-63`). So when T041 starts, `definedness.test.ts` pins the emitter's conditional rule over the `cand`-joined predicate, not the pre-T040 string; T041 itself says so two bullets later (`T041:41-42`). The brief therefore carries both the stale string and the correct note, and an implementer who takes line 35 as the expected text pins the wrong departure.
- Fix direction: Reword the F2 bullet to describe the departure without the pre-T040 SMT-LIB text — the emitter still guards the consequent's definedness with the antecedent while `calculus` `definedness` conjoins both operands — or give the text as T040 leaves it and say it is the post-T040 form.

### F2
- Severity: low
- Kind: preference
- Criterion: PLAN / "How waves run", the sentence "Waves 1, 6, 7 and 8 hold such chains" (`PLAN.md:21-23`)
- Evidence: `.project/plan/PLAN.md:21`; `.project/plan/PLAN.md:190`; `.project/plan/PLAN.md:184`
- Found: The paragraph enumerates the waves that hold same-wave `deps` chains as 1, 6, 7 and 8. Wave 12 now holds T040 → T041: the table gives T041 `deps: T011, T040` (`PLAN.md:190`), and the wave goal says "T041 then drops ..." (`PLAN.md:184`). Wave 12 is the live recovery wave, so the one paragraph that explains layered execution omits the chain the build is about to run. Execution still follows the `deps` field, so nothing is mis-scheduled; the prose is just stale.
- Fix direction: Add wave 12 to the sentence's list and to the enumeration, as `T040 → T041`.

## Summary

No criterion-level defect found in the repaired wave 12 material: T040 and T041 restate every known refusal-breaking test in the same landing (`constants.test.ts:153-188`, `packages/check/src/domain-and-sampling.test.ts:324-359`, `packages/smt/src/definedness.test.ts`), T040's Verify names all four new test titles and T041's names the removed and replacement titles, T041's `deps` includes T040, T019 acceptance 1 matches SC4's C7 wording at all four places, the SC4 coverage rows name T040 AC1/AC2 and T019 AC1, and the dependency notes explain both the T040 landing reruns and the T040 → T041 edge. The panel records two low-severity prose corrections: T041's F2 bullet still carries the pre-T040 emitted text that its own next bullet says T040 replaces (F1), and PLAN's "How waves run" enumeration predates wave 12's T040 → T041 chain (F2). Neither blocks the repair.
