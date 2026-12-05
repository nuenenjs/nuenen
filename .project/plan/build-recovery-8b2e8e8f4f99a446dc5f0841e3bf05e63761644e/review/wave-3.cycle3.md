# Review — wave 3, cycle 3

Wave verdict: pass
Cycle: 3
Depth: full
Tasks reviewed: 2

Inspection mode: immutable patch on the supplied verify sidecar at the review base ecb82c5234599e62247e7c5a6899ca670eee84c0, with the repair receipt `repair-evidence-T039.json` (status `ok`, repair T039, base 3706d73512f33e56c39a6a8a803ef33d37bd19b8, commit f2c360cf572be0d972d286e7b3746fa17e3b9ec8, `earlier_repairs` T038 at 2d0fca4e04901f4874ad694ea7b4fb8f5bfe14b2, no `later_repairs`). Identity: `git rev-parse f2c360c^` is 3706d73 (T039's recorded `base`); cycle 2 proved `2d0fca4^` = 756522d, `fb6e952^` = 8dba256 and `e93c479^` = 53bd7f3. `git diff --stat 14ba930 3706d73` touches only `.project/` files and `git diff --stat f2c360c ecb82c5` only `.project/build/verify-ledger.jsonl`, so every product file judged here has T039's landing blob at the review base, and T038's product is T039's repair base. T039's landing changes `packages/calculus/src/index.ts` and `packages/calculus/src/constants.test.ts` (both inside its `files`) and its own task file, where only `status`, `agent` and `base` change, plus appended Log entries. `git log fb6e952..ecb82c5 -- packages/smt .project/tasks/T009-smt-core.md` lists only T009's own landing. The three commits in `14ba930..ecb82c5` carry the public gmail address as author and committer. T038 and T039 are Wave 10 and Wave 11 repair tasks, so their evidence is judged inside T008's section below. Nothing was re-run except two throwaway probes of `wlp` and `evaluate` (`node`, Node.js 26.13.1, importing the sidecar's `packages/calculus/src/index.ts`): the orchestrator's `capture-matrix.ts` and Claude's own `nested-probe.ts`. Line positions below were read at this base (`index.ts` 791 lines, `constants.test.ts` 189 lines).

## T008 — Add quantifiers, division, constants, subranges and the evaluator to calculus: pass

- ✅ T008/AC1 — repaired by T039. The quantifier case of `substitute` now renames the dummy when any mapped value mentions its name as a free variable or as a logical constant (`values.some((value) => mentionedNames(value).has(dummy))`, `index.ts:273`), and the fresh name avoids every free and constant name of the range, the term and the mapped values (`index.ts:274-281`; `mentionedNames` at `index.ts:453-455` unions `freeNames` at `index.ts:387` and `constantNames` at `index.ts:422`). Cycle 2's case, re-measured: `capture-matrix.ts` reports `cases 608, failing cases 0`, exit 0 (forall and exists, targets `y` and `n`, mapped values over variables, constants and their sums on five names, every state over the five names with values -1 to 2). Cases the matrix leaves out, measured with `nested-probe.ts` over 4096 states each, all with 0 disagreeing states between `evaluate` of the `wlp` and `evaluate` of the predicate after the assignment: an inner `exists('i1', ...)` under `forall('i', ...)` with `y := constant('i')` (the outer rename picks `i1`, and the recursion renames the inner binder in turn); `forall('i1', forall('i', ...))` with the same assignment; `y := i1 + constant('i')`; an existential with `equal`; and the concurrent assignment `y, m := constant('i'), i`. `constants.test.ts:153-170` pins the renamed form `forall('i1', ...)` and `constants.test.ts:172-188` the `evaluate` agreement in `{ n: 2n, i: -1n }`. `quantifiers.test.ts` is unchanged (21 tests). CI run 47481253504 (head ecb82c5, `Check calculus`): `quantifiers.test.ts` 21 and `constants.test.ts` 14 tests passed in node and in chromium; 141 node and 142 browser tests in all.
- ✅ T008/AC2 — unchanged by the repairs: `division.test.ts` evaluates `quot`, `rem`, `div` and `mod` on both E4 sign cases, `exactDivide` defined only when the divisor divides, all five operators `undefined` at divisor 0, and reads back `wlp` and `wp` with definedness conjoined (builders at `index.ts:160-179`). CI run 47481253504: 23 tests passed in node and chromium.
- ✅ T008/AC3 — unchanged by the repairs: `subrange.test.ts` (narrowing yields `subrange narrowing`, widening none, E7 true at 0 and 10 and false at -1 and 11) and `evaluate.test.ts`; `obligations` at `index.ts:688`. CI run 47481253504: 12 and 25 tests passed in both projects.
- ✅ T008/AC4 — `assign` refuses a logical constant as a target with an error naming the place (`index.ts:196`; `constants.test.ts:75`), and substitution for `x` leaves `constant('x')` and `constant('X')` as written (`constants.test.ts:96-110`); T039 only adds tests to this file and changes none of the earlier ones. The run-time `TypeError` for a constant target needs no ruling (cycle 1, unchanged). CI run 47481253504: 14 tests passed in node and chromium.
- ✅ T008/AC5 — unchanged by the repairs: `conditional.test.ts` shows `definedness` following the left-to-right reading of `cand` and `cor` (`definedness` at `index.ts:306`). CI run 47481253504: 10 tests passed in both projects.
- ✅ T008/IF1 — repaired: the builders, `skip`, `assign`, `compose`, `wlp` and `wp` keep their contract signatures, and `substitute(expression, mapping)` (`index.ts:254`) now replaces free names without capturing a logical constant under a quantifier, both when a renamed dummy could land on a constant's name (T038) and when a mapped value holds a constant named like the dummy (T039), as measured under T008/AC1.
- ✅ T008/IF2 — unchanged by the repairs: `VariableType` has the frozen `subrange` object, `ObligationName` is `'postcondition' | 'subrange narrowing'`, and `obligations(program, correctness = 'total')` keeps its shape and order (`index.ts:688`).
- ✅ T008/IF3 — unchanged exports with the contract's signatures; T039 adds only the private `mentionedNames`. `evaluate` reads a constant from the state by name (`index.ts:475`).

Repair evidence: receipt `repair-evidence-T039.json`; repair landing f2c360c; T039's orchestrator Verify (Log and ledger entry recorded 2026-12-05T04:56:13Z) exit 0, `npm ci` then `typecheck`, `lint`, `test` for calculus, 3 tasks succeeded. Earlier repair T038 at 2d0fca4, judged in cycle 2 and re-checked here through the same probes.

Warnings (non-blocking):
- T039's orchestrator Verify replayed all three targets from the Nx cache (`3 tasks: 3 succeeded, 3 cached`), so it re-ran nothing; CI run 47481253504 ran calculus `typecheck`, `lint`, `test` and `test-browser` green at ecb82c5, the independent evidence for the repair.
- A logical constant and a quantifier dummy, or a constant and a variable, that the user writes with the same name in one predicate collide in `evaluate`'s `State`; that clash is in the input, not made by substitution, and INTENT.md E19 (held-out, SC4, T010's work) refuses it. The capture matrix leaves those inputs out. Not judged here.
- `evaluate` decides a quantifier only over a range written `lower <= dummy and dummy < upper` (`index.ts:590`, marked `shortcut:`); carried from cycle 1, needs no ruling.

Contract violations (blocking):
- none; no path outside T008's, T038's or T039's `files` changed.

## T009 — Stand up smt with its core emitter and the z3 adapter's lifecycle: pass

- ✅ T009/AC1 — no T009 path changed since its landing (`git log fb6e952..ecb82c5 -- packages/smt` lists only e93c479). `project.json` holds the one tag `pkg:smt` with `typecheck`, `test`, `test-browser` and inferred `lint`; CI run 47481253504 `Check smt` passed at ecb82c5 (cycle 1 evidence, unchanged files).
- ✅ T009/AC2 — `emit.test.ts` asserts the full emitted text for every core form (cycle 1 evidence, unchanged file); CI run 47481253504 `Check smt` green.
- ✅ T009/AC3 — two decisions together, the model read back under the program's names and z3's timeout set on every decision (cycle 1 and 2 evidence, unchanged files).
- ✅ T009/AC4 — the adapter follows the spike record's high-level route, loads `z3-solver` by dynamic import, gives `unsat`, `sat` with a model and `unknown` with reason `timeout`, and a second `dispose` starts no solver work (E1); cycle 1 and 2 evidence, unchanged files.
- ✅ T009/IF1 — package layout as cycle 1 recorded (unchanged files).
- ✅ T009/IF2 — the emitter and adapter consume `Obligation`, `Expression` and `State` from `@nuenen/calculus`; T039 changes no exported type (it adds only the private `mentionedNames`).
- ✅ T009/IF3 — `toSmtLib`, `createZ3Adapter`, `Z3Adapter`, `SolverAnswer` and `SolverSeam` exported as cycle 1 recorded (unchanged files).
- ✅ T009/IF4 — `docs/records/z3-spike.md` records every outcome `yes`, and the adapter does not use the low-level fallback (cycle 1 evidence, unchanged).

Warnings (non-blocking):
- Carried from cycle 1, waiting for Lars's confirmation: after the watchdog fires the adapter stays stopped and answers `unknown` with reason `watchdog` for every later decision, which narrows SYNTHESIS's "reused after it"; record it before T016 builds on it. Not a blocker.
- Each adapter owns its own z3 instance, so T016's `check` must hold one adapter per process or Worker (cycle 1, unchanged).

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ Unaffected by the repairs: T009/AC4 and held-out E1 as settled in cycle 1 (unchanged smt files; CI run 47481253504 `Check smt` green at ecb82c5). N7 dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ Unaffected by the repairs: `smt` has the four targets (T009/AC1); CI run 47481253504 logs `Successfully ran targets typecheck, lint, test, test-browser for project calculus` and the `smt` job passed. E3 and N8 dismissed.

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant as an assignment target and in a guard, and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: pass
- ✅ This wave's share holds: the `wlp` and `wp` read back for a quantifier no longer capture a logical constant (T008/AC1: `capture-matrix.ts` 608 cases with 0 failing, `nested-probe.ts` 5 cases with 0 disagreeing states, `constants.test.ts:153-188`); held-out E4 in `division.test.ts` (23 tests) and held-out E5 in `quantifiers.test.ts` (21 tests) pass in CI run 47481253504; `assign` refuses a logical constant as a target (T008/AC4). The statement forms, guards, E6, and E18 to E20 belong to T010, a later wave. N9 dismissed.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ Unaffected by the repairs (which change only `substitute`'s quantifier case): held-out E7 in `subrange.test.ts` (12 tests) and `evaluate.test.ts` (25 tests) pass in CI run 47481253504 (T008/AC3). The residue, the simplifier laws and E8 belong to T013, a later wave. N10 dismissed.

## Fixed since last cycle

- `packages/calculus/src/quantifiers.test.ts` builds universal and existential quantifiers, reads back `wlp` and `wp` through substitution with renaming (T008/AC1), the `substitute` interface bullet (T008/IF1) and SC4 — confirmed fixed: a constant named like the dummy inside a mapped value now forces a rename (`index.ts:273`); cycle 2's probe case renames to `i1` and agrees under `evaluate` (`constants.test.ts:153-188`), `capture-matrix.ts` drops from 76 failing cases (orchestrator's record at 14ba930) to 0 (re-run here), and the nested-binder cases in `nested-probe.ts` all agree. No regression in the unaffected criteria: CI run 47481253504 green across calculus, smt, check, tooling and formatting.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: T008/AC1, T008/IF1 and SC4 failed in cycles 1 and 2 on two cases of a constant captured by a quantifier dummy; both are now fixed and measured.
- warnings worth a human eye: T009's adapter stays stopped after a watchdog stop (waits for Lars's confirmation, record before T016); T039's orchestrator Verify was a full cache replay, so CI run 47481253504 is the independent evidence.
