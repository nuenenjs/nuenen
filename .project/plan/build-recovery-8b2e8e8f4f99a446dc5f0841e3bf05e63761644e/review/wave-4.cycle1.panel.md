# Wave panel

Wave: 4
Cycle: 1
Families: deepseek
Actionable: 0
Warnings: 3
Conflicts: 0

## Actionable

- none

## Warnings

- medium / preference — T010 / Interface contract, Statement forms (T010/IF3), and T010 / Interface contract, expression forms (T010/IF2); canonical fix at `.project/review/wave-4.cycle1.md:15`
  evidence: `.project/review/wave-4.cycle1.md:15`; `packages/calculus/src/index.ts:1356-1361`; `packages/calculus/src/division.test.ts:110-128`, `:130-143`
  found: The canonical fix for the `cand` blocker tells the fix task to update only `statements.test.ts:203-220` and to add one new `wp` test. The `cand` join also changes `wp` of an assignment whose value is `div`, `mod`, `quot`, `rem` or `exactDivide`, and `division.test.ts` asserts `wp` strictly equal to the `and`-joined expected value at `:126` (the four-operator table) and `:142` (`exactDivide`). Those two assertions fail under the proposed change, so the fix as briefed leaves `calculus:test` red at exactly the tests T010/IF2 cites as passing (23 division tests). The `wlp` assertions (`:105`, `:125`, `:141`) stay correct under the ruling, which covers only `wp`.
  fix: Extend the T010 fix to `division.test.ts`, rewriting the two `wp` expectations (`:126`, `:142`) to the `cand` join while leaving the `wlp` expectations unchanged, add the division case to the `cand`/identity tests, and re-run and record T010/IF2's division count after the change.
  source: wave-4.cycle1.panel.deepseek.md

- medium / preference — T011 / Interface contract, solver seam (T011/IF3), blocker evidence at `.project/review/wave-4.cycle1.md:36`
  evidence: `.project/review/wave-4.cycle1.md:8`, `:36`; `packages/smt/src/index.ts:104-111`; `packages/calculus/src/index.ts:477-482`; `packages/smt/src/definedness.test.ts:262-277`
  found: The blocker's load-bearing example is false. `y != 0 => (y != 0 and (x div y) = 1)` is not unsat: at `y = 1, x = 0` the antecedent holds, `(x div 1) = 1` is false, and the negation of the implication is satisfied. The review's own inspection paragraph (`:8`) says `smt` was judged from source and CI only and nothing but a `calculus` probe was re-run, so the "z3 answers unsat" line has no run behind it. The underlying point is still sound from source — `wellDefined` gives `implies` the `cand` reading (`packages/smt/src/index.ts:104-111`) while `calculus` `definedness` conjoins both operands' definedness (`packages/calculus/src/index.ts:477-482`), pinned by `definedness.test.ts:262-277` — but the stated z3 result and the example do not support it.
  fix: Replace the example with one that can witness the departure — an antecedent that holds where the term is undefined, such as `y = 0 => (x div y) = 1` — or state the mismatch as the emitted `(=> (> y 0) (distinct y 0))` against the strict `and`, without asserting a solver verdict; in the fix direction at `:37`, give the solver test a consequent that is true wherever defined (such as `(x div y) = (x div y)`) so "comes back unsat" is what the test can actually show.
  source: wave-4.cycle1.panel.deepseek.md

- medium / criterion — T011 / acceptance 1
  evidence: `.project/tasks/T011-smt-every-form.md:46`; `.project/review/wave-4.cycle1.md:38`; `packages/smt/src/index.ts:104-111`; `packages/smt/src/definedness.test.ts:262-277`
  found: The canonical marks T011/AC1 pass while its own blocker says the emitter does not emit the obligation's definedness condition. AC1 asks that `definedness.test.ts` show "the definedness condition of every partial term asserted alongside the negated obligation"; the pinned implication test (`definedness.test.ts:262-277`) emits the consequent's definedness only under `(=> (> y 0) ...)`, so the `div` term's condition is conditional on the antecedent rather than asserted for every state. The calculus `definedness` that T011/IF2 makes authoritative is strict for `implies` (`packages/calculus/src/index.ts:477-482`), so the file does not meet AC1 as written. Passing AC1 and failing IF3 on the same emission is inconsistent, and the AC needs a ruling rather than a pass.
  fix: Fail T011/AC1 alongside T011/IF3 and state the required change (strict implication definedness, with the test rewritten to pin it); alternatively, if Lars rules for the conditional reading, rewrite AC1 to say the consequent's definedness is asserted only where its antecedent holds and record the ruling, as the review does for the `wlp` join.
  source: wave-4.cycle1.panel.deepseek.md

## Conflicts

- none

## By family

# Panel — wave 4, cycle 1

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free
- Depth: full

## Findings

### F1
- Severity: medium
- Kind: preference
- Criterion: T010 / Interface contract, Statement forms (T010/IF3), and T010 / Interface contract, expression forms (T010/IF2); canonical fix at `.project/review/wave-4.cycle1.md:15`
- Evidence: `.project/review/wave-4.cycle1.md:15`; `packages/calculus/src/index.ts:1356-1361`; `packages/calculus/src/division.test.ts:110-128`, `:130-143`
- Found: The canonical fix for the `cand` blocker tells the fix task to update only `statements.test.ts:203-220` and to add one new `wp` test. The `cand` join also changes `wp` of an assignment whose value is `div`, `mod`, `quot`, `rem` or `exactDivide`, and `division.test.ts` asserts `wp` strictly equal to the `and`-joined expected value at `:126` (the four-operator table) and `:142` (`exactDivide`). Those two assertions fail under the proposed change, so the fix as briefed leaves `calculus:test` red at exactly the tests T010/IF2 cites as passing (23 division tests). The `wlp` assertions (`:105`, `:125`, `:141`) stay correct under the ruling, which covers only `wp`.
- Fix direction: Extend the T010 fix to `division.test.ts`, rewriting the two `wp` expectations (`:126`, `:142`) to the `cand` join while leaving the `wlp` expectations unchanged, add the division case to the `cand`/identity tests, and re-run and record T010/IF2's division count after the change.

### F2
- Severity: medium
- Kind: preference
- Criterion: T011 / Interface contract, solver seam (T011/IF3), blocker evidence at `.project/review/wave-4.cycle1.md:36`
- Evidence: `.project/review/wave-4.cycle1.md:8`, `:36`; `packages/smt/src/index.ts:104-111`; `packages/calculus/src/index.ts:477-482`; `packages/smt/src/definedness.test.ts:262-277`
- Found: The blocker's load-bearing example is false. `y != 0 => (y != 0 and (x div y) = 1)` is not unsat: at `y = 1, x = 0` the antecedent holds, `(x div 1) = 1` is false, and the negation of the implication is satisfied. The review's own inspection paragraph (`:8`) says `smt` was judged from source and CI only and nothing but a `calculus` probe was re-run, so the "z3 answers unsat" line has no run behind it. The underlying point is still sound from source — `wellDefined` gives `implies` the `cand` reading (`packages/smt/src/index.ts:104-111`) while `calculus` `definedness` conjoins both operands' definedness (`packages/calculus/src/index.ts:477-482`), pinned by `definedness.test.ts:262-277` — but the stated z3 result and the example do not support it.
- Fix direction: Replace the example with one that can witness the departure — an antecedent that holds where the term is undefined, such as `y = 0 => (x div y) = 1` — or state the mismatch as the emitted `(=> (> y 0) (distinct y 0))` against the strict `and`, without asserting a solver verdict; in the fix direction at `:37`, give the solver test a consequent that is true wherever defined (such as `(x div y) = (x div y)`) so "comes back unsat" is what the test can actually show.

### F3
- Severity: medium
- Kind: criterion
- Criterion: T011 / acceptance 1
- Evidence: `.project/tasks/T011-smt-every-form.md:46`; `.project/review/wave-4.cycle1.md:38`; `packages/smt/src/index.ts:104-111`; `packages/smt/src/definedness.test.ts:262-277`
- Found: The canonical marks T011/AC1 pass while its own blocker says the emitter does not emit the obligation's definedness condition. AC1 asks that `definedness.test.ts` show "the definedness condition of every partial term asserted alongside the negated obligation"; the pinned implication test (`definedness.test.ts:262-277`) emits the consequent's definedness only under `(=> (> y 0) ...)`, so the `div` term's condition is conditional on the antecedent rather than asserted for every state. The calculus `definedness` that T011/IF2 makes authoritative is strict for `implies` (`packages/calculus/src/index.ts:477-482`), so the file does not meet AC1 as written. Passing AC1 and failing IF3 on the same emission is inconsistent, and the AC needs a ruling rather than a pass.
- Fix direction: Fail T011/AC1 alongside T011/IF3 and state the required change (strict implication definedness, with the test rewritten to pin it); alternatively, if Lars rules for the conditional reading, rewrite AC1 to say the consequent's definedness is asserted only where its antecedent holds and record the ruling, as the review does for the `wlp` join.

## Summary

The three canonical blockers identify real defects at the cited code: `conjoin` joins definedness with `and` in `wp` (`packages/calculus/src/index.ts:1356-1361`), `statements.test.ts` lacks the assignment-target refusal test that only `constants.test.ts:75-83` holds, and `wellDefined` gives `implies` the `cand` reading against `calculus` `definedness`. The passes the review records for T012/AC1-AC4, IF1-IF3 and N2, and for T010/AC2-AC3, IF1-IF2 and the loop obligations, hold at the files, and the logical-constants warning matches story 46a and the tests that would break if the builder refused constants in assigned and declared values. The panel adds three corrections to the record: the T010 `cand` fix as briefed misses the two `division.test.ts` `wp` assertions it will break (F1); the T011 blocker's "z3 answers unsat" example is false and unmeasured, though the strictness mismatch it illustrates is real (F2); and T011/AC1 is marked pass although the same conditional implication definedness makes the criterion fail as written (F3).
