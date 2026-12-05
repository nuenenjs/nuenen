# Review — wave 3, cycle 2

Wave verdict: pass
Cycle: 2
Depth: full
Tasks reviewed: 2

Inspection mode: immutable patch, read from the verify sidecar at the recorded review base 8fdbd3e3222e08193aefa33a16fe6158c2b4926e (sidecar `HEAD` is that commit, working tree clean). Full review at the current HEAD without a `repair-evidence` receipt, as briefed. Identity: `5e9cb93^` is 7471b5b (T040's `base`) and `ccd400f^` is 02be95b (T041's `base`); cycle 1 proved the T008, T009, T038 and T039 identities. `git log f2c360c..8fdbd3e` over the wave's product files lists T010, T011, `9f9116f` (adds a reuse-after-watchdog section to `docs/records/z3-spike.md`; the four outcomes are unchanged), T040 and T041. So the product judged here is T008 and T009 as T038, T039, T040 and T041 left them, which is the checkout at 8fdbd3e. T040 changes `packages/calculus/src/index.ts` (`wp` joins definedness with `cand` through `requireDefined`, `index.ts:1246-1258`, used by the assignment, alternative and local cases at `index.ts:1380-1424`; `refuseConstant` on assigned values, local values and guards), `division.test.ts` and `constants.test.ts`; T041 changes `packages/smt/src/index.ts` (drops `implies` from `wellDefined`'s left-to-right case) and adds tests to `z3-adapter.test.ts` without changing T009's. Both landings carry the public gmail address as author and committer. Verify evidence: the orchestrator Verify entries in the T040 Log (line 152, pass, exit 0, `9 tasks: 9 succeeded`) and the T041 Log (line 114, pass, exit 0, `3 tasks: 3 succeeded`) and their ledger rows; none re-run. CI: run 47533448909 (head 02be95b, T040's ledger commit) and run 47534113420 (head 8fdbd3e, the review base itself) both completed with conclusion success on every job (`Check calculus`, `Check smt`, `Check check`, `Check tooling`, `Check formatting`). One throwaway probe (Node.js 26.13.1) imported `packages/calculus/src/index.ts` from the sidecar.

## T008 — Add quantifiers, division, constants, subranges and the evaluator to calculus: pass

- ✅ T008/AC1 — settled in cycle 1 (T038 and T039 repairs; `capture-matrix.ts` 608 cases, 0 failing). T040 leaves `substitute` unchanged and the quantifier `wp` paths carry no partial term, so `requireDefined` returns the plain join there. Probe at 8fdbd3e: E5 gives `true` for `forall` and `false` for `exists` over an empty range. CI run 47534113420: `quantifiers.test.ts` 21 tests passed in node and chromium.
- ✅ T008/AC2 — at 8fdbd3e `division.test.ts:112-140` reads back `wlp` with the definedness joined by `and` and `wp` with it joined by `cand` for `div`, `mod`, `quot`, `rem` and `exactDivide`; E4's sign cases and divisor-0 cases unchanged. Probe: `wp(assign(['x'], [div(x, y)]), x = 1)` has kind `cand` and evaluates to `false` at `{ x: 4n, y: 0n }` and `true` at `{ x: 4n, y: 4n }`; `wlp` of it has kind `and`. CI run 47534113420: 23 tests passed in node and chromium.
- ✅ T008/AC3 — `subrange.test.ts` and `evaluate.test.ts` unchanged by T040 and T041 in their T008 cases; CI run 47534113420: 14 and 25 tests passed in node and chromium.
- ✅ T008/AC4 — target refusal unchanged (`index.ts:316-320`); probe: `assign([constant('c')], ...)` throws `assign: target 1 is the logical constant c, and a logical constant cannot be assigned`. T040 restated the two renaming tests that assigned a constant (`constants.test.ts:153-188`) through `substitute(predicate, new Map([['y', constant('i')]]))`, as C7 asks, and keeps the untouched-constant substitution case (`constants.test.ts:103-110`). CI run 47534113420: 14 tests passed in node and chromium.
- ✅ T008/AC5 — `conditional.test.ts` unchanged; CI run 47534113420: 10 tests passed in node and chromium.
- ✅ T008/IF1 — `skip`, `assign`, `compose`, `wlp`, `wp` and `substitute(expression, mapping)` keep their contract signatures at 8fdbd3e (`wp` and `wlp` at `index.ts:1360-1366`); `assign` now also refuses a constant in a value, which INTENT C7 requires.
- ✅ T008/IF2 — `VariableType`, `ObligationName` and `obligations(program, correctness = 'total')` unchanged by T040 and T041.
- ✅ T008/IF3 — the exported builders, `definedness`, `evaluate` and `State` unchanged in shape by T040 and T041; typecheck passed in T040's orchestrator Verify and CI run 47534113420.

Repair evidence: T040 landing 5e9cb93 (Log line 152) and T041 landing ccd400f (Log line 114), on top of cycle 1's T038 2d0fca4 and T039 f2c360c.

Warnings (non-blocking):
- The orchestrator Verify runs of T040 and T041 replayed every target from the Nx cache (`9/9 hit`, `3/3 hit`); CI run 47534113420 on the review base is the independent run.
- `evaluate` decides a quantifier only over a range written `lower <= dummy and dummy < upper` (marked `shortcut:`); needs no ruling (earlier waves).

Contract violations (blocking):
- none; T040 and T041 changed only paths in their `files` and their own task files.

## T009 — Stand up smt with its core emitter and the z3 adapter's lifecycle: pass

- ✅ T009/AC1 — settled in cycle 1; `packages/smt/project.json` and `package.json` unchanged since; CI run 47534113420 `Check smt` success.
- ✅ T009/AC2 — `emit.test.ts` unchanged by T040 and T041; CI run 47534113420: 6 tests passed in node and chromium.
- ✅ T009/AC3 — T041 adds two tests to `z3-adapter.test.ts` and rewrites one T011 test's obligation; T009's two-decision, model-read-back and timeout tests are unchanged and `z3-adapter.ts` is untouched since e93c479. CI run 47534113420: `z3-adapter.test.ts` 13 tests passed in node.
- ✅ T009/AC4 — `z3-adapter.ts` unchanged; unsat, sat, unknown with reason timeout and the second `dispose` (E1) tests pass in CI run 47534113420 and T041's orchestrator regression Verify of T009 (pass, exit 0). The stays-stopped-after-watchdog design is approved by Lars ("1: OK").
- ✅ T009/IF1 — package layout unchanged since cycle 1 (`vitest.browser.config.ts`, README, single entry point).
- ✅ T009/IF2 — the emitter still consumes `Obligation`, `Expression` and `State` from `@nuenen/calculus`; T041's `wellDefined` change follows calculus `definedness` for `implies`.
- ✅ T009/IF3 — `toSmtLib`, `createZ3Adapter`, `Z3Adapter`, `SolverAnswer` and `SolverSeam` exports unchanged by T041.
- ✅ T009/IF4 — `docs/records/z3-spike.md:31-34` still reads all four outcomes `yes`; `9f9116f` only appends a later section.

Warnings (non-blocking):
- Each adapter owns its own z3 instance, so `check` must hold one adapter per process or Worker (README says so).

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ T009/AC4 and held-out E1 pass in CI run 47534113420 `Check smt` and T041's regression Verify of T009; the spike record's four outcomes read `yes` (`docs/records/z3-spike.md:31-34`). N7 dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share: `smt` lists the four targets with tag `pkg:smt` (T009/AC1, unchanged since cycle 1; CI run 47534113420 `Check smt`). E3 and N8 dismissed.

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ This wave's share, re-checked at 8fdbd3e: quantifiers with `wlp` and `wp` and held-out E5 (`quantifiers.test.ts`, 21 tests); division operators with `wlp` joined by `and` and `wp` joined by `cand` as Lars's ruling fixes ("2: OK"), with held-out E4 (`division.test.ts:112-140`, 23 tests); the assignment-target refusal (T008/AC4). All pass in node and chromium in CI run 47534113420. Probe: `wp` of `x := x div y` against `x = 1` is `false`, not `undefined`, at `y = 0`; assigned values, local values and guards that name a constant are refused with the place named. The statement forms, E6, E18 to E20 and the other refusals are T010's and T040's (T040/AC1, T040/AC2), outside this wave. N9 dismissed.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ This wave's share: held-out E7 in `subrange.test.ts` (14 tests) and `evaluate.test.ts` (25 tests) pass in node and chromium in CI run 47534113420 (T008/AC3). The residue, the simplifier laws and E8 belong to T013. N10 dismissed.

## Fixed since last cycle

- SC4 (cycle 1 finding: `wp` joined definedness with `and`, not the ruled `cand`) — confirmed fixed by T040 (5e9cb93): `requireDefined` at `index.ts:1246-1258` joins with `cand` under total correctness; `division.test.ts:112-140` pins `cand` for `wp` and keeps `and` for `wlp`; probe gives `false` at divisor 0; CI run 47534113420 green. No regression found in T008's or T009's criteria from T040 or T041.
- Cycle 1 warning on `constants.test.ts:153-188` assigning a constant — resolved by T040 (now through `substitute`).

## Summary for orchestrator

- blocked findings: none
- repeat offenders: none
- warnings worth a human eye: T040's and T041's orchestrator Verify runs were full cache replays; CI run 47534113420 on the review base is the independent run.
