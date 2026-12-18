# Review — wave 3, cycle 1

Wave verdict: blocked
Cycle: 1
Depth: full
Tasks reviewed: 2

Inspection mode: immutable patch, read from the verify sidecar at the recorded review base 29577551f4b1920615b6c9d2359566ef00fcc0a5. Later waves changed `packages/calculus/src/index.ts` after wave 3, so the product judged here is the landed objects, not the checkout: T008's product as the repairs T038 and T039 (waves 10 and 11) left it, `git show f2c360c:<path>` for every calculus file, and T009's product at `e93c479`. Identity: `fb6e952^` is 8dba256 (T008's `base`), `e93c479^` is 53bd7f3 (T009's `base`), `2d0fca4^` is 756522d (T038's `base`), `f2c360c^` is 3706d73 (T039's `base`); `git diff --stat fb6e952 756522d -- packages/calculus packages/smt` shows only T009's smt files, `git diff --stat 2d0fca4 3706d73 -- packages/calculus packages/smt` is empty, and `git log 8dba256..f2c360c -- packages package-lock.json` lists only the four landings, so the calculus files at `f2c360c` are exactly T008 plus T038 plus T039, and smt at `f2c360c` is T009's landing. `git diff --stat f2c360c ecb82c5` touches only `.project/build/verify-ledger.jsonl`, so CI run 47481253504 (head ecb82c5, conclusion success, jobs `Check calculus`, `Check smt`, `Check check`, `Check tooling`, `Check formatting` all success) ran this exact product. Each landing changes only paths in its task's `files` plus its own task file, where only `status`, `agent` and `base` change, plus appended Log entries. All four landings carry the public gmail address as author and committer. Verify evidence: the orchestrator Verify entries in the T008, T009, T038 and T039 Logs and their ledger rows (commits fb6e952, e93c479, 2d0fca4, f2c360c, all `result=pass`); none were re-run. One throwaway probe was run (Node.js 26.13.1) against `git show f2c360c:packages/calculus/src/index.ts` copied into the scratchpad. Command evidence from the set-aside cycle 3 review (`capture-matrix.ts` 608 cases with 0 failing, `nested-probe.ts`) is reused for T008/AC1, since the files it measured are unchanged.

## T008 — Add quantifiers, division, constants, subranges and the evaluator to calculus: pass

- ✅ T008/AC1 — as repaired by T038 (2d0fca4) and T039 (f2c360c): `substitute`'s quantifier case renames a dummy that a mapped value mentions as a free variable or a logical constant, and picks a fresh name off every free and constant name (`index.ts:254-281` at f2c360c); `quantifiers.test.ts` builds `forall` and `exists`, reads back `wlp` and `wp` with renaming, and shows E5 (empty-range `forall` true, `exists` false). Reused measurements on this unchanged product: `capture-matrix.ts` 608 cases, 0 failing; `nested-probe.ts` 5 cases, 0 disagreeing states. CI run 47481253504: `quantifiers.test.ts` 21 tests passed in node and chromium.
- ✅ T008/AC2 — `division.test.ts` (unchanged by T038 and T039) evaluates E4's sign cases for `quot`, `rem`, `div`, `mod`, `exactDivide` defined only when the divisor divides, every operator `undefined` at divisor 0, and reads back `wlp` and `wp` of each operator in an assignment with the definedness condition conjoined (`division.test.ts:97-143`); CI run 47481253504: 23 tests passed in both projects. The criterion's wording is met by the `and` join the product uses; the join Lars's 2026-12-05 ruling now fixes for `wp` (`cand`) is recorded under SC4 below.
- ✅ T008/AC3 — `subrange.test.ts` shows the narrowing assignment's `subrange narrowing` obligation, none for a widening one, and E7 (holds at 0 and 10, false at -1 and 11); `evaluate.test.ts` shows a predicate's value in a state and `undefined` where undefined; both unchanged by the repairs. CI run 47481253504: 12 and 25 tests passed in both projects.
- ✅ T008/AC4 — `assign` refuses a logical constant as a target with a `TypeError` naming its position and name (`index.ts:196-206` at f2c360c; `constants.test.ts:75-85`), and substitution for `x` leaves `constant('x')` and `constant('X')` untouched (`constants.test.ts:103-110`). The run-time `TypeError` needs no ruling (earlier waves). CI run 47481253504: 14 tests passed in both projects.
- ✅ T008/AC5 — `conditional.test.ts` shows `definedness` following the left-to-right reading of `cand` and `cor` and `evaluate` giving `false` and `true` for the two defined cases; unchanged by the repairs. CI run 47481253504: 10 tests passed in both projects.
- ✅ T008/IF1 — the core builders, `skip`, `assign`, `compose`, `wlp`, `wp` and `substitute(expression, mapping)` keep their contract signatures at f2c360c; `substitute` replaces free names without capture (T038 and T039 repairs, measured under T008/AC1).
- ✅ T008/IF2 — `VariableType` gains the frozen `subrange` type, `ObligationName` is `'postcondition' | 'subrange narrowing'`, and `obligations(program, correctness = 'total')` keeps its shape and order.
- ✅ T008/IF3 — `forall`, `exists`, `cand`, `cor`, `div`, `mod`, `quot`, `rem`, `exactDivide`, `constant`, `entry`, `subrange`, `definedness`, `evaluate` and `State` are exported with the contract's signatures; `evaluate` reads a constant from the state by name.

Repair evidence: T038 landing 2d0fca4 and T039 landing f2c360c; their orchestrator Verify entries (T038 Log line 86, ledger 2026-12-05T04:24:43Z; T039 Log line 81, ledger 2026-12-05T04:56:13Z) exit 0 with `3 tasks: 3 succeeded`.

Warnings (non-blocking):
- The orchestrator Verify of T008, T038 and T039 each replayed all three targets from the Nx cache (`3 tasks: 3 succeeded, 3 cached`); CI run 47481253504 on the same product is the independent run.
- `constants.test.ts:153-188` (T039) reaches its renaming case through `wlp(assign(['y'], [constant('i')]), ...)`, an assignment of a constant that INTENT C7 now refuses; C7 says new tasks restate such tests, and T040 acceptance 5 carries it. Not judged as a finding here.
- `evaluate` decides a quantifier only over a range written `lower <= dummy and dummy < upper` (marked `shortcut:`); needs no ruling (earlier waves).

Contract violations (blocking):
- none; T008, T038 and T039 changed only paths in their `files` and their own task files.

## T009 — Stand up smt with its core emitter and the z3 adapter's lifecycle: pass

- ✅ T009/AC1 — `packages/smt/project.json` at e93c479 holds the one tag `pkg:smt` and targets `typecheck`, `test`, `test-browser` (lint inferred); `package.json` names `@nuenen/calculus` as a dependency and `z3-solver` `^5.4.1` as a peer marked optional in `peerDependenciesMeta`. T009's orchestrator Verify (ledger e93c479, pass) ends with `nx show project smt --json | rg -q '"test-browser"'`; CI run 47481253504 `Check smt` success.
- ✅ T009/AC2 — `emit.test.ts` declares `Int` and `Bool` symbols for variables and a logical constant and asserts the negated obligation for the core forms (`emit.test.ts:39-145`); CI run 47481253504 ran it in node and chromium.
- ✅ T009/AC3 — `z3-adapter.test.ts` settles two decisions requested together (`:98`), reads a model back as a `State` of `bigint` and `boolean` under the program's names (`:61`), and shows z3's timeout set on every call (`:86`; `solver.set('timeout', budgetMs)` at `z3-adapter.ts:58`).
- ✅ T009/AC4 — the adapter follows the spike record's high-level route (`docs/records/z3-spike.md:31-34`, all `yes`, no fallback), loads `z3-solver` by dynamic import (`z3-adapter.ts:20`), and `z3-adapter.test.ts` shows unsat (`:47`), sat with a model (`:61`), unknown with reason timeout (`:78`) and a second `dispose` returning without error and starting no solver work (`:127`, E1); the Node.js run exits by itself (T009 orchestrator Verify exit 0; CI `Check smt` success). The stays-stopped-after-watchdog design is approved by Lars ("1: OK").
- ✅ T009/IF1 — package layout per the recipe: `@nuenen/smt` 0.0.0, ESM, MIT, the three config files with `z3-adapter.test.ts` left out of the browser project with its reason (`vitest.browser.config.ts:10`), README naming Dijkstra first, `src/index.ts` the only entry point.
- ✅ T009/IF2 — the emitter and adapter consume `Obligation`, `Expression` and `State` from `@nuenen/calculus` unchanged.
- ✅ T009/IF3 — `toSmtLib`, `createZ3Adapter`, `Z3Adapter`, `SolverAnswer` and `SolverSeam` exported with the contract's shapes.
- ✅ T009/IF4 — `docs/records/z3-spike.md` has the four one-line outcomes, all `yes`, so no `- fallback:` line is needed and the adapter does not use the low-level call.

Warnings (non-blocking):
- Each adapter owns its own z3 instance, so `check` must hold one adapter per process or Worker (README says so).

Contract violations (blocking):
- none

## Intent coverage

### SC1 — The z3 spike's record shows unsat, sat with a model, unknown with reason timeout, and a clean process exit from the repository's own install, or records the failure and the fallback taken.: pass
- ✅ T009/AC4 and held-out E1 (`z3-adapter.test.ts:127`) pass, recorded in T009's orchestrator Verify and CI run 47481253504 `Check smt`; the spike record reads all four outcomes `yes`. N7 dismissed.

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share: `smt` lists the four targets with tag `pkg:smt` (T009/AC1, T009 orchestrator Verify, CI run 47481253504 `Check smt`). E3 and N8 dismissed.

### SC4 — At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`.: fail
- ✅ Held: quantifiers with `wlp` and `wp` and held-out E5 (T008/AC1, T038 and T039 repairs), division operators with held-out E4 (T008/AC2), and the assignment-target refusal (T008/AC4), all passing in CI run 47481253504. The statement forms, E6, the guard, E18 to E20 and the refusals in assigned and declared values are T010's and T040's (T040 acceptance 1), outside this wave. N9 dismissed.
- ❌ At the `@nuenen/calculus` builder API, a test builds each statement form, quantifier and division operator and reads back weakest liberal preconditions and weakest preconditions, with an empty alternative aborting and an empty repetition skipping; the builder refuses a logical constant anywhere in a statement or a guard (an assignment target, an assigned value, a local declaration's value, a guard), and reads back the weakest precondition of a specification statement whose postcondition uses `entry(x)`. — found: the weakest precondition read back for a division operator in an assignment is not the one Lars's ruling of 2026-12-05 fixes ("2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that."). At f2c360c `wp` is `wlp` (`index.ts:768-771`), whose assignment case joins definedness with plain `and` through `conjoin` (`index.ts:778-783`); `division.test.ts:110-126` and `:130-142` pin that `and` form for `wp`. Probe: `wp(assign(['x'], [div(x, y)]), x = 1)` has kind `and`, and `evaluate` of it at `{ x: 4n, y: 0n }` is `undefined`, where `cand(y != 0, (x div y) = 1)` gives `false`. This is the same unmet requirement T040 carries in its `sc4` and `t010_interface_contract` findings.
  fix: as T040 plans: in `packages/calculus/src/index.ts`, make `wp` of an assignment the definedness of its values joined with `cand` to the substituted postcondition (definedness first, the rest unchanged where definedness is `true`), and rewrite the two `wp` expectations in `packages/calculus/src/division.test.ts` to the `cand` join, keeping the `wlp` ones and E4 (T040 acceptance 2 and 4).

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ This wave's share: held-out E7 in `subrange.test.ts` (12 tests) and `evaluate.test.ts` (25 tests) pass in CI run 47481253504 (T008/AC3). The residue, the simplifier laws and E8 belong to T013, a later wave. N10 dismissed.

## Fixed since last cycle

- Cycle 1 after recovery base 8b2e8e8; no earlier cycle under the current INTENT.

## Summary for orchestrator

- blocked findings: SC4 (`packages/calculus/src/index.ts`, `packages/calculus/src/division.test.ts`): `wp` joins definedness with `and`, not the ruled `cand`; the same requirement T040 carries (`sc4`, `t010_interface_contract`), so no new fix task is needed.
- repeat offenders: none under the current INTENT.
- warnings worth a human eye: T008's, T038's and T039's orchestrator Verify runs were full cache replays, and CI run 47481253504 is the independent run; T039's renaming tests assign a constant, which C7 now refuses (T040 acceptance 5 restates them).
