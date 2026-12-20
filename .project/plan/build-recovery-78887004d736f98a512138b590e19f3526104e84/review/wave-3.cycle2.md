# Review — wave 3, cycle 2

Wave verdict: pass
Cycle: 2
Depth: full
Tasks reviewed: 2

Inspection mode: full review at the current HEAD under GSD Path build step 7's fallback (no repair-evidence receipt;
reviewer-wave, Re-review after a proven repair: "briefs this review in full at the current HEAD without a receipt").
The product judged is the review sidecar's checkout at review base c077ba5. `git diff --stat 2853cbb c077ba5 --
packages/` and `git diff --stat 5a2008f c077ba5 -- packages` are both empty, so the packages at c077ba5 are those
cycle 1 measured at 2853cbb and those CI run 50561866348 (at 5a2008f) checked. CI evidence: check run 50561866348,
re-checked with `gh run view`: completed, success, every job success; `Check calculus` reads "Successfully ran targets
typecheck, lint, test, test-browser for project calculus" (17 node and 18 chromium test files passed) and `Check smt`
the same for `smt`. Repair evidence: the fix tasks T038 (wave 10), T039 (wave 11) and T063 (wave 21), whose `## Review
findings` name T008/AC1, T008/IF1 and SC4; T063's Log records the defect gone at a8a3d1c with no product change and
names the tests that pin each case. No Verify was re-run; one probe was run (below). The original landings and the
cycle 1 verdicts are history.

## T008 — Add quantifiers, division, constants, subranges and the evaluator to calculus: pass

- ✅ T008/AC1 — `packages/calculus/src/quantifiers.test.ts` builds both quantifiers, reads back `wlp` and `wp` with renaming, and holds E5 at lines 218 ("gives a universal quantifier over an empty range true") and 224 ("gives an existential quantifier over an empty range false"); 31 tests passed in node and chromium in run 50561866348. The cycle 1 unsoundness is repaired: `substitute`'s quantifier case (`packages/calculus/src/index.ts:389-410`) now decides the rename from `mentionedNames` of the mapped values and builds the names a fresh dummy avoids from `mentionedNames` of range, term and values, where `mentionedNames` is free names plus logical constant names (`index.ts:672-674`). Measured with a scratch probe importing c077ba5's `index.ts` in Node.js 26.13.1: case (a) `wlp(assign(['y'], [variable('i')]), forall('i', 0 <= i and i < n, i <= y + constant('i1')))` renames the dummy to `i2`, and in `{ n: 2n, i: 0n, i1: -1n }` the precondition evaluates `false` as does Q after the assignment (`y: 0n`); `wp` gives the same dummy and value. Case (b) `assign(['y'], [constant('i')])` throws "assign: value 1 uses the logical constant i, and a logical constant cannot appear in a statement" (INTENT C7); the same substitution done directly, `substitute(Q, y ↦ constant('i'))`, renames the dummy to `i1`, and in `{ n: 2n, i: -1n }` it evaluates `false`, agreeing with Q at `y: -1n`. `constants.test.ts:126-203` pins both cases.
- ✅ T008/AC2 — `packages/calculus/src/division.test.ts` holds the four sign cases (lines 22-23, 33-34, 47-49, 62-63), the undefined exact division -7/2 (line 91) and the per-operator tables (lines 113, 146); 23 tests passed in node and chromium in run 50561866348. Settled cycle 1 evidence otherwise; the file's assertions are unchanged in kind.
- ✅ T008/AC3 — `packages/calculus/src/subrange.test.ts` keeps the E7 table "yields a narrowing obligation that at n = %d evaluates to %s" (line 203), 18 tests; `evaluate.test.ts` 35 tests; both passed in node and chromium in run 50561866348.
- ✅ T008/AC4 — `packages/calculus/src/constants.test.ts:75` "refuses a logical constant as an assignment target, naming the place" and `:118` `it.each(['x', 'X'])` "leaves the logical constant %s untouched"; 15 tests passed in node and chromium in run 50561866348.
- ✅ T008/AC5 — `packages/calculus/src/conditional.test.ts`, 11 tests, passed in node and chromium in run 50561866348; settled cycle 1 evidence for the four `definedness` cases and the two `evaluate` cases.
- ✅ T008/IF1 — the builders, `skip`, `assign`, `compose`, `wlp`, `wp` and `substitute` keep their signatures (`substitute` at `index.ts:375-378`), and `substitute` replaces free names without capture, a logical constant included, as measured under T008/AC1 above; `typecheck` and `lint` pass for `calculus` in run 50561866348.
- ✅ T008/IF2 — settled cycle 1 evidence (`VariableType` with `subrange`, `ObligationName` with `'subrange narrowing'`, obligation order); the subrange tests pass in run 50561866348.
- ✅ T008/IF3 — settled cycle 1 evidence for the exported expression forms, `State` and `evaluate`; the six test files import them through the public entry point and pass with `typecheck` in run 50561866348.

Warnings (non-blocking):
- `evaluate` still decides a quantifier only over a range written `lower <= dummy and dummy < upper` and returns `undefined` for other range shapes (marked `shortcut:`), as cycle 1 noted.

Contract violations (blocking):
- none. The repairs T038, T039 and T063 stayed inside `packages/calculus/src` and their own task files; T063 changed no product file.

## T009 — Stand up smt with its core emitter and the z3 adapter's lifecycle: pass

- ✅ T009/AC1 — `packages/smt/project.json:6` `"tags": ["pkg:smt"]`; `packages/smt/package.json` keeps `@nuenen/calculus` `0.0.0` as a dependency and `z3-solver` `^5.4.1` as an optional peer (lines 19-26); run 50561866348's `Check smt` reads "Successfully ran targets typecheck, lint, test, test-browser for project smt".
- ✅ T009/AC2 — `packages/smt/src/emit.test.ts`, 24 tests, passed in node and chromium in run 50561866348 (later waves added tests; the core-form assertions of cycle 1 are settled).
- ✅ T009/AC3 — `packages/smt/src/z3-adapter.ts:59` still sets `solver.set('timeout', budgetMs)` on every decision; `z3-adapter.test.ts`, 19 tests, passed on the x64 Linux runner in run 50561866348.
- ✅ T009/AC4 — the adapter loads SMT-LIB text with `solver.fromString` (`z3-adapter.ts:60`), the route `docs/records/z3-spike.md:31-34` records; E1's test "returns without error when dispose is called a second time" is at `z3-adapter.test.ts:284` and passed in run 50561866348.
- ✅ T009/IF1 — settled cycle 1 evidence for the package layout; the tag and package fields above are unchanged.
- ✅ T009/IF2 — settled cycle 1 evidence; `smt` imports `Obligation` and builders from `@nuenen/calculus` (`packages/smt/src/index.ts:1-14`).
- ✅ T009/IF3 — `packages/smt/src/index.ts` exports `toSmtLib` (line 55), `createZ3Adapter`, `SolverAnswer`, `Z3Adapter` (lines 17-21) and `SolverSeam` (line 23); `z3-solver` is reached by the dynamic `import('z3-solver')` at `z3-adapter.ts:20`.
- ✅ T009/IF4 — `docs/records/z3-spike.md:31-34` reads unsat yes, sat with a model yes, unknown with reason timeout yes, clean exit after killThreads yes; no fallback is due.

Warnings (non-blocking):
- As cycle 1: E1's "starts no solver work" is shown by code, not observed by the test; after a watchdog stop the adapter answers `unknown` with reason `watchdog` instead of reloading z3.

Contract violations (blocking):
- none (settled cycle 1 evidence; no repair task touched T009's files).

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ This wave's share (T009/AC4): the adapter follows the record's text route and held-out E1 ("returns without error when dispose is called a second time", `z3-adapter.test.ts:284`) passed in run 50561866348. N7 is dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (T009/AC1): `smt` runs the four targets in run 50561866348 with the one tag `pkg:smt`. E3 and N8 are dismissed.

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ This wave's share (T008/AC1, T008/AC2): quantifier `wlp` and `wp` no longer capture a logical constant (measured, T008/AC1 above), held-out E5 passes (`quantifiers.test.ts:218`, `:224`) and held-out E4 passes (`division.test.ts`, 23 tests), both in run 50561866348; a constant as an assigned value is refused at `assign` (measured, case (b)). The statement forms, the refusal in guards and local declarations, and E18 to E20 belong to T010, T040 and later waves. N9 is dismissed.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ This wave's share (T008/AC3): held-out E7 is the table at `subrange.test.ts:203`, and `evaluate.test.ts` gives a predicate's value in a state; both passed in run 50561866348. The residue and simplifier clauses and E8 belong to T013 and T019. N10 is dismissed.

## Fixed since last cycle

- `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming, and shows a universal quantifier over an empty range true and an existential one false (E5). — confirmed fixed: cases (a) and (b) measured at c077ba5 (T008/AC1 above); repaired by T038 and T039, confirmed by T063's Log.
- T008/IF1 (`substitute` replaces free names without capture) — confirmed fixed: same measurement.
- SC4 — confirmed fixed for this wave's share: same measurement.
- Regressions: none found; run 50561866348 passes every job on the same packages.

## Summary for orchestrator

- blocked findings: none.
- repeat offenders: the logical constant capture failed T008 in earlier cycles; it is repaired and measured sound at c077ba5.
- warnings worth a human eye: `evaluate`'s single quantifier range shape (marked shortcut); E1's "starts no solver work" shown by code only.
