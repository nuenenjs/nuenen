# Review — wave 4, cycle 2

Wave verdict: pass
Cycle: 2
Depth: full
Tasks reviewed: 3

Inspection mode: immutable patch, read in the verify sidecar at the recorded review base 8fdbd3e3222e08193aefa33a16fe6158c2b4926e (second cycle after build recovery 8b2e8e8, INTENT C7), a full review at the current HEAD without a `repair-evidence` receipt. Identity: `git rev-parse` gives `0da27d8^` = 57a6c95f (T010 `base`), `da82ebf^` = 1e1a739a (T011 `base`), `f74f84e^` = 0f26ee30 (T012 `base`), `5e9cb93^` = 7471b5b0 (T040 `base`), `ccd400f^` = 02be95b9 (T041 `base`). `git log` from each wave 4 landing to HEAD shows only T040 (`5e9cb93`) and T041 (`ccd400f`) touching `packages/calculus`, `packages/smt` and `packages/check`, and `git diff --stat ccd400f HEAD -- packages` is empty, so every product file judged here has its repair-landing blob at the review base. T040 changes only paths in its `files` plus its task file; T041 likewise; in both task files only `status`, `agent` and `base` change and Log entries are appended. All five commits carry the public gmail address as author and committer. Verify evidence: each task's `orchestrator Verify` Log entry (T040 and T041 both exit 0, both full cache replays: 9/9 and 3/3), and T040's regression Verify of T007 to T012 and T041's of T009 and T011 (all exit 0). CI: run 47533448909 (head 02be95b, T040's ledger commit) and run 47534113420 (head 8fdbd3e, the review base) completed with success on every job (`gh run view --json`, read for this review); in 47534113420, `statements.test.ts` (32 tests), `entry.test.ts` (15), `loops.test.ts` (10), `division.test.ts` (23), `constants.test.ts` (14), `quantifiers.test.ts` (21), `definedness.test.ts` (15) and `domain-and-sampling.test.ts` (18) each passed in both the Node.js and Chromium projects, and `z3-adapter.test.ts` (13) in Node.js; no `Test Files ... failed` line. Nothing was re-run except one throwaway probe (`node` v26.13.1) importing the sidecar's `packages/calculus/src/index.ts`. Cycle 1's settled evidence is reused for the criteria the repairs did not touch.

## T010 — Cover every statement form and the loop obligations in calculus: pass

- ✅ T010/AC1 — `statements.test.ts` now holds the assignment-target refusal ("refuses a logical constant as an assignment target, naming the place", `:274`, expecting the `assign: target 1 is the logical constant X, and a logical constant cannot be assigned` message) beside the guard refusal (`:298`); every form built with `wlp` and `wp` (per-form blocks and the identity table `:195-270`), E6 at `:68` (empty repetition skips) and `:357` (empty alternative aborts). `entry.test.ts` is unchanged since cycle 1 (specification statement with `entry(x)`, E18, E19, E20, settled there). Both files passed in node and chromium in CI 47534113420.
- ✅ T010/AC2 — `loops.test.ts` and `loopObligations` are untouched by T040 (only `weakest`'s `assign`, `alternative` and `local` cases and the builders changed); cycle 1's evidence stands, and `loops.test.ts` (10 tests) passed in node and chromium in CI 47534113420.
- ✅ T010/AC3 — `statements.test.ts:255` checks for every form, plus a new "assign with a partial term" form (`:200`), that `wp(S, Q)` agrees with `cand(wp(S, true), wlp(S, Q))` under `evaluate` over the test's grid; passed in CI 47534113420. With `wp` joined by `cand` per Lars's ruling, `cand` is the reading of "conjoined" under which the identity holds in states where a term is undefined; T040 acceptance 3 states it so.
- ✅ T010/IF1 — `ObligationName` and `obligations(program, correctness = 'total')` are unchanged by T040; cycle 1's evidence stands.
- ✅ T010/IF2 — the T008 expression forms keep their signatures (T040's `index.ts` diff touches no expression builder, `definedness` or `evaluate`); `quantifiers.test.ts`, `division.test.ts` (held-out E4 cases unchanged), `subrange.test.ts` and `evaluate.test.ts` passed in node and chromium in CI 47534113420.
- ✅ T010/IF3 — the statement-form signatures and `entry` placement hold as in cycle 1, and `wp` now joins each definedness condition to the rest with `cand`, definedness first, through `requireDefined` (`packages/calculus/src/index.ts:1246-1258`) in the `assign` (`:1380`), `alternative` and `local` cases, giving the rest unchanged where definedness is `true`; `wlp` (the `partial` path) keeps `conjoin`. Probe: `wp(assign(['x'], [div(x, y)]), x = 1)` has kind `cand` and `evaluate` gives `false` at `{ x: 4, y: 0 }`; the alternative and local-block analogues also give `cand` and `false` at y = 0; `wlp` of the assignment has kind `and`; `wp` of `x := x + y` is the bare substituted equality. Tests: `statements.test.ts:157-193` ("joins definedness with cand" for assignment, guards and declared value), `division.test.ts` expects `cand` in `wp` and `and` in `wlp` for all five operators. This is what Lars's "2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that." and "1-2: OK" (keeping `cand` on guards and declared values as well) require.

Recorded choices, judged against the contract:
- `requireDefined` returns the plain `conjoin` shape under partial correctness and when definedness is `true`, so obligations without a partial term keep their cycle 1 shape; `check` and `smt` `emit.test.ts` compare those exactly and passed in CI 47534113420.
- T040 rewrote T008's two renaming tests in `constants.test.ts` to call `substitute` directly instead of assigning `constant('i')`, as C7 directs ("Tests that assign a constant ... name it in a condition instead"); they still show the dummy renamed to `i1`.

Warnings (non-blocking):
- T040's orchestrator Verify was a full cache replay (9/9 cached); CI 47533448909 and 47534113420 are the independent evidence.

Contract violations (blocking):
- none

## T011 — Emit every expression form with its definedness conditions: pass

- ✅ T011/AC1 — `definedness.test.ts` emits every form with each partial term's condition inside `(assert (not (and D P)))`; after T041 the condition is asserted in every state, an implication's included: the antecedent-guarded test is gone (`rg` finds no "defined only where its antecedent holds") and "asks for both operands of an implication to be defined, whatever its antecedent" (`:262`) pins `(=> (distinct |y| 0) (distinct |y| 0))`, the definedness of the consequent's `cand`, with no guard by `(> |y| 0)`. A constant used as a divisor is declared unconstrained and asked to be nonzero (`:279`). 15 tests passed in node and chromium in CI 47534113420. The cycle 1 warning that this criterion admitted the conditional reading is closed: only the strict reading is emitted now.
- ✅ T011/AC2 — `z3-adapter.test.ts:169` decides `div`, `mod`, `quot`, `rem` and exact division on 7 and 6 against 2 in the four sign cases and at divisor 0, expecting unsat where `evaluate` gives a value and sat with the pinned `{ a, b }` where it gives `undefined`; `:216` comes back sat with `y = 0` for `(x div y) * y + x mod y = x`; passed in node in CI 47534113420. Judgment of T041's rewrite of the table test: the obligation is now `cor(not(pinned), quotient = value)` built as an `Obligation` value rather than through `obligations` with a pinning precondition. Under the strict implication the emitted condition for `pinned => Q` is `Q`'s definedness in every state, which is false at any b = 0, so every row would come back sat and the test would no longer compare anything; `cor`'s definedness, `pinned => (b != 0)` (and the exact-division clause), confines the check to the pinned state, so a defined row is unsat exactly when z3's quotient equals `evaluate`'s value and the divisor-0 row is sat with the pinned model. That still is the comparison AC2 asks for, at the four sign cases and divisor 0, and the criterion names no obligation source; T041/AC4 ("T011's other acceptance criteria still met") holds.
- ✅ T011/AC3 — `z3-adapter.test.ts:248` (bounded existential, unsat) and `:268` (constant `X` in the model as a bigint) are unchanged by T041 and passed in node in CI 47534113420.
- ✅ T011/IF1 — `program`, `obligations` and `Obligation` are consumed unchanged; `toSmtLib(obligation: Obligation)` reads only `predicate`.
- ✅ T011/IF2 — every T008 expression form is emitted, and `entry` still throws a `TypeError` naming it; T041 changed no emission of a term.
- ✅ T011/IF3 — `wellDefined` no longer has an `implies` arm (`packages/smt/src/index.ts:73-125`; T041 diff deletes `case 'implies':`), so an implication falls to the default arm and conjoins both operands' definedness, as `calculus` `definedness` does (`packages/calculus/src/index.ts:427-493`). Compared arm by arm: quantifiers, `negate`/`not`, the division operators and the default arm match; `cand`/`cor` and exact division join with `and` where `calculus` uses `cand`, which is the same condition under SMT-LIB's two-valued reading, so the emitted condition is equivalent to `definedness(obligation.predicate)`, as the T040/T041 definedness-join interface asks. `z3-adapter.test.ts:232` ("answers unsat for a division under a precondition that rules out a zero divisor": `x := x div y` under `y != 0`, postcondition `x = x`) comes back unsat, so the precondition still guards the division through the `cand` in `wp`; passed in node in CI 47534113420. Variables and constants are declared as `Int` or `Bool` symbols, constants unconstrained; `createZ3Adapter`, `Z3Adapter`, `SolverAnswer` and `SolverSeam` are T009's and unchanged.

Warnings (non-blocking):
- T041's orchestrator Verify was a full cache replay (3/3 cached); CI 47534113420 is the independent evidence.

Contract violations (blocking):
- none

## T012 — Decide obligations over declared domains and by sampling: pass

- ✅ T012/AC1 — `domain-and-sampling.test.ts` keeps "required test" 1, 2, 3, 4, 5, 7 and 9 (only the `logical constants` block changed since cycle 1); 18 tests passed in node and chromium in CI 47534113420.
- ✅ T012/AC2 — `packages/check/src` is unchanged since T012's landing (`git diff --stat f74f84e HEAD -- packages/check` shows only the test file); cycle 1's evidence stands.
- ✅ T012/AC3 — `package.json`, `packages/check/package.json` and `package-lock.json` are unchanged since T012's landing; `fast-check` 4.11.0 exact at the root and `^4.11.0` in `check`, as in cycle 1.
- ✅ T012/AC4 — T040 restated the two tests (`:324-358`) with a `skip()` body and postcondition `X = 0`, so no test assigns a constant (C7; `rg` over `packages/**/*.test.ts` finds no `assign` with a `constant(` value); `:332` finds the domain counterexample holding `X` and `:346` reports a bigint `X` by sampling; passed in node and chromium in CI 47534113420.
- ✅ T012/IF1 — `program` and `obligations` are consumed through `check`, unchanged.
- ✅ T012/IF2 — `evaluate` and the expression forms are consumed unchanged; T040 changed none of them.
- ✅ T012/IF3 — `check`, `ObligationResult` and every `RefusalReason` are as in cycle 1; `packages/check/src/index.ts` is unchanged.

Recorded choices, and judgment prohibition N2:
- N2 holds as in cycle 1: `packages/check/src` is unchanged, so the only proved results are still `proved by rule` and `proved over a domain`, both with premises 1 and 2, and sampling still maps to `checked by sampling`. With `wp` now giving `false` rather than `undefined` where a guarded term is undefined, an obligation that was refused as `undefined in a checked state` can now come back refuted instead; no proved path changes.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none

## Intent coverage

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ Every statement form built with `wlp` and `wp` (`statements.test.ts`), quantifiers with held-out E5 (`quantifiers.test.ts`, 21 tests) and division operators with held-out E4 (`division.test.ts`, 23 tests, the E4 cases unchanged by T040) passed in node and chromium in CI 47534113420; E6 at `statements.test.ts:68` and `:357`. The builder refuses a logical constant in all four places, each with a `TypeError` naming the place: assignment target (`statements.test.ts:274`), assigned value nested or whole (`:284`, `refuseConstant` at `index.ts:326`), local declaration's value (`:99`, `index.ts:274`), guard (`:298`, `index.ts:230`). Probe: `assign(['x'], [constant('X')])`, `assign(['x'], [add(x, constant('X'))])`, a constant inside a quantifier in an assigned value, `local({ t: { type: 'integer', value: constant('X') } }, skip())` and a guard naming `X` all throw; a program whose postcondition names `X` still builds, so constants stay allowed in conditions. The weakest precondition read back for an assignment with a partial term is now the ruled `cand` form (`statements.test.ts:162`; probe gives `false` at y = 0). The specification statement with `entry(x)` (`entry.test.ts`, held-out E18, E19 and E20) is unchanged since cycle 1 and passed in node and chromium in CI 47534113420. N9 dismissed.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ This wave's share holds: required tests 1, 2, 3, 4, 5, 7 and 9 exist under those titles in `packages/check/src/domain-and-sampling.test.ts` and passed in node and chromium in CI 47534113420 (T012/AC1). Tests 6, 8, 10, 11, 12 and 16 belong to T014, T016 and T018 in later waves. E11 and N11 dismissed.

## Fixed since last cycle

- `t010_ac1` (T010 acceptance 1) — confirmed fixed: the assignment-target refusal test is in `statements.test.ts:274` (T040, `5e9cb93`).
- `t010_interface_contract` (T010 statement-forms interface, T010/IF3) — confirmed fixed: `wp` joins definedness with `cand` for assignment, guards and declared values (`index.ts:1246-1258`; probe and `statements.test.ts:157-193`).
- `sc4` — confirmed fixed: constants refused in assigned and declared values (`index.ts:274`, `:326`; tests `:99`, `:284`) and the `cand` join; the tests that assigned a constant now name it in a condition (`constants.test.ts`, `domain-and-sampling.test.ts:324-358`).
- `t011_interface_contract` (T011 solver-seam interface, T011/IF3) — confirmed fixed: the `implies` arm is gone from `wellDefined` (T041, `ccd400f`), the strict reading is pinned (`definedness.test.ts:262`), and the guarded division comes back unsat (`z3-adapter.test.ts:232`).
- Regressions: none found; every package test file named above passed in node and chromium (z3 tests in node) in CI 47534113420 at the review base.

## Summary for orchestrator

- blocked findings: none. Every cycle 1 locator (`t010_ac1`, `t010_interface_contract`, `sc4`, `t011_interface_contract`) is closed by the landed T040 and T041, so the pending duplicate fix tasks T042 and T043 (wave 13) carry findings that no longer hold.
- repeat offenders: none.
- warnings worth a human eye: T040's and T041's orchestrator Verify runs were full cache replays; CI 47533448909 and 47534113420 are the independent evidence. T041's z3 table test now builds its obligation as an `Obligation` value with `cor` instead of through `obligations`; judged as meeting T011/AC2 above.
