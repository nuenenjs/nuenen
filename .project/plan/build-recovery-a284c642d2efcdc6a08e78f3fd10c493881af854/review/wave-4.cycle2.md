# Review — wave 4, cycle 2

Wave verdict: pass
Cycle: 2
Depth: full
Tasks reviewed: 3

Inspection mode: full review at the current HEAD under GSD Path's build step 7 fallback, with no repair-evidence
receipt. The review sidecar is at review base a91b0cb; every criterion is judged against the product as it stands
there. Product delta since cycle 1's base 9ef0500, measured with `git diff --stat 9ef0500 a91b0cb -- packages/ tools/
package.json package-lock.json`: one file, `packages/smt/src/definedness.test.ts` (+21 lines, T065's pin test in
340ab8b). T064 (2392aff) changes only its task file. So every observation cycle 1 measured at 9ef0500 (including the
T040 and T041 repairs) still describes the product here except that one test, which this review read in full.
Verify evidence: T064's and T065's orchestrator Verify and regression Verify entries (each exit 0, `typecheck lint
test` for `calculus` and `smt`, plus regression runs over `calculus check smt` and `interpreter`). CI, read with `gh
run view`: check run 50602994504 at c077ba5, whose product differs from a91b0cb only by T065's test, success in every
job (calculus, smt, check, interpreter, tooling, formatting); check run 50604560373 at a91b0cb itself, success in every job (calculus, smt, check, interpreter, tooling, formatting).
The original landings (T010 ec0ef4f, T011 857665c, T012 fdb9a44) and cycle 1's verdicts are history.

## T010 — Cover every statement form and the loop obligations in calculus: pass

- ✅ T010/AC1 — at a91b0cb `packages/calculus/src/statements.test.ts` holds `assign` > "refuses a logical constant as an assignment target, naming the place" (`:301-309`, `assign([constant('X')], [integer(1n)])` throws `assign: target 1 is the logical constant X, and a logical constant cannot be assigned`) and `guard` > "refuses a logical constant in its condition, naming the place" (`:325-331`); with E6 (`:68` "with no guarded commands skips", `:384` "with no guarded commands aborts") and the per-form `wlp`/`wp` read-backs. `entry.test.ts` (unchanged since cycle 1, which measured the read-back, E18 in nine places, E19 and E20 holding) completes the criterion. Calculus job green in run 50602994504 (same calculus product as a91b0cb).
- ✅ T010/AC2 — `packages/calculus/src/loops.test.ts` unchanged since cycle 1, which measured the five obligations in fixed order, the variant pair left out under `'partial'` and no precondition fact about an assigned name; calculus job green in run 50602994504.
- ✅ T010/AC3 — `statements.test.ts` per-form `wp(S, Q)` against `and(wp(S, true), wlp(S, Q))` identity table, unchanged since cycle 1's measurement; green in run 50602994504.
- ✅ T010/IF1 — `ObligationName`, `obligations(program, correctness = 'total')` and frozen `program` in `packages/calculus/src/index.ts`, unchanged since cycle 1.
- ✅ T010/IF2 — the T008 expression forms keep their signatures and `entry` is refused outside a specification statement's postcondition; `packages/calculus/src/index.ts` unchanged since cycle 1.
- ✅ T010/IF3 — the statement builders have the contract's signatures and `wp`/`wlp` cover every `Statement` kind; unchanged since cycle 1.

Warnings (non-blocking):
- T010/AC3 exercises the specification statement's identity only with an empty frame (carried from cycle 1).

Contract violations (blocking):
- none: T064's commit 2392aff changes only `.project/tasks/T064-fix-wave-4-cycle-1.md` (appended Log and orchestrator fields).

## T011 — Emit every expression form with its definedness conditions: pass

- ✅ T011/AC1 — at a91b0cb `wellDefined` in `packages/smt/src/index.ts:76-111` gives only `cand` and `cor` the short-circuit reading, so `implies` takes the strict default and both operands must be defined, matching calculus `definedness`. Pinned by `packages/smt/src/definedness.test.ts:263` ("asks for both operands of an implication to be defined, whatever its antecedent") and by T065's new test at `:280-298`, which expects `toSmtLib` of `y != 0 => (x div y) = 1` to emit `(assert (not (and (distinct |y| 0) (=> true (=> (distinct |y| 0) (= (div |x| |y|) 1))))))`: the divisor's condition is asserted unguarded, where the old `cand` reading would emit `(=> (distinct |y| 0) (distinct |y| 0))`. The other forms (`div`, `mod`, `quot`, `rem`, exact division, `cand`, `cor`, `forall`, `exists`, `entry` refused, an unconstrained constant divisor asked to be nonzero) are unchanged since cycle 1's measurement. T065's Log: smt `typecheck lint test` pass, 4 files, 61 tests; orchestrator Verify exit 0; smt job at a91b0cb in run 50604560373: success.
- ✅ T011/AC2 — `packages/smt/src/z3-adapter.test.ts` unchanged since cycle 1, which measured z3 agreeing with `evaluate` on the five operators in four sign cases and the divisor-0 sat model; smt job green in run 50602994504.
- ✅ T011/AC3 — the bounded existential and the logical-constant obligation with the constant in the model, `z3-adapter.test.ts`, unchanged since cycle 1; smt job green in run 50602994504.
- ✅ T011/IF1 — consumed from calculus unchanged; `toSmtLib` takes an `Obligation`.
- ✅ T011/IF2 — consumed from calculus unchanged; the emitter imports the expression builders and types from `@nuenen/calculus`.
- ✅ T011/IF3 — the emitted condition for an implication is now calculus `definedness` of it (T011/AC1 above); declarations, unconstrained constants, `createZ3Adapter`, `Z3Adapter`, `SolverAnswer` and `SolverSeam` unchanged from T009 and holding, as cycle 1 measured.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: T065's commit 340ab8b changes `packages/smt/src/definedness.test.ts` (in its `files`) and its task file (appended Log and orchestrator fields).

## T012 — Decide obligations over declared domains and by sampling: pass

- ✅ T012/AC1 — `packages/check/src/domain-and-sampling.test.ts` holds required tests 1, 2, 3, 4, 5, 7 and 9 at the `check` seam; `packages/check/` unchanged since cycle 1, which measured all seven passing; check job green in run 50602994504.
- ✅ T012/AC2 — `enumerate` and `sample` results as cycle 1 measured (`packages/check/src/index.ts`, `domain.ts`, `sampling.ts` unchanged).
- ✅ T012/AC3 — `fast-check` pinned at exactly 4.11.0 in the root `package.json` and `^4.11.0` in `packages/check/package.json`; neither file changed since cycle 1.
- ✅ T012/AC4 — the logical-constant refutation over a domain and by sampling, unchanged since cycle 1 (under INTENT C7's restated program).
- ✅ T012/IF1 — consumed: `check` calls `obligations(program, options.correctness)` and keeps its order; unchanged.
- ✅ T012/IF2 — consumed: `evaluate`, `Expression`, `State`, `VariableType` from `@nuenen/calculus`; unchanged.
- ✅ T012/IF3 — `check`, `CheckOptions`, `ObligationResult` and `RefusalReason` as cycle 1 measured; unchanged.
- ✅ N2 (judgment) — no path turns a sampled, bounded, unknown or refused result into proved, and every proved result carries premises 1 and 2; `packages/check/src` unchanged since cycle 1's reading.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: no commit since cycle 1 touches T012's files.

## Intent coverage

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ This wave's share is T010/AC1, which passes above. At a91b0cb `statements.test.ts` pins all four refusal places: assignment target (`:301`), assigned value nested or whole (`:311`, `assign: value 2 uses the logical constant N, ...`), a local declaration's value (`:126`, `local: the value of t uses the logical constant N, ...`) and a guard (`:325`). E6 (`:68`, `:384`), the statement forms' `wlp`/`wp` and the `entry(x)` read-back hold; held-out E4 (`packages/calculus/src/division.test.ts`) and E5 (`packages/calculus/src/quantifiers.test.ts`), E18, E19 and E20 (`entry.test.ts`) unchanged since cycle 1 and green in the calculus job of run 50602994504. N9 is dismissed.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ This wave's share (T012/AC1): required tests 1, 2, 3, 4, 5, 7 and 9 exist at the `check` seam and pass (check job, run 50602994504). Tests 6, 8, 10, 11, 12 and 16 belong to later waves. E11 and N11 are dismissed in INTENT.md.

## Fixed since last cycle

- (SC4) `packages/calculus/src/statements.test.ts` builds each statement form and reads back its `wlp` and `wp`, shows an empty alternative aborting and an empty repetition skipping (E6, part of SC4), and shows the builder refusing a logical constant as an assignment target and in a guard; `packages/calculus/src/entry.test.ts` reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`, refuses `entry(x)` in a precondition, an invariant, a guard, a statement and any predicate outside a specification statement's postcondition with an error naming the place (E18), refuses a program in which a constant and a variable share a name, compared case-sensitively, with an error naming both (E19), and shows `entry(x)` for a variable outside the frame giving the same weakest precondition as `x` written in its place (E20). — confirmed fixed: target-refusal test at `statements.test.ts:301-309` (repair T040, measured by T064 at b2f0e34 and here at a91b0cb).
- SC4 — confirmed fixed: assigned-value and local-value refusals at `statements.test.ts:311` and `:126` (T040), plus the target and guard refusals.
- `packages/smt/src/definedness.test.ts` shows `toSmtLib` emitting each expression form, with the definedness condition of every partial term asserted alongside the negated obligation and each constant declared as an unconstrained symbol. — confirmed fixed: `implies` strict in `wellDefined` (T041), pinned by T065's test at `definedness.test.ts:280-298` on the finding's exact predicate.
- T011's `@nuenen/smt` solver seam criterion (T011/IF3) — confirmed fixed by the same change.
- Regressions: none; the only product change since cycle 1 is T065's added test.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none; both cycle 1 failures are fixed in the product at a91b0cb.
- warnings worth a human eye: T010/AC3 exercises the specification statement's identity only with an empty frame. Pending duplicates T042 and T043 (wave 13) carry findings already fixed.
