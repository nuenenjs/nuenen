# Review — wave 5, cycle 2

Wave verdict: pass
Cycle: 2
Depth: full
Tasks reviewed: 3

Inspection mode: full review at the current HEAD without a receipt, the fallback GSD Path's build step 7 prescribes
when no repair receipt can be issued. The review sidecar is at review base 389202e (`git log -1` in the sidecar), and
the wave's product is judged as it stands there. Evidence: the code and tests at 389202e; check run 50605640997, whose
`headSha` is 389202eda1a79320d7bb2c4895c83b521d05916a (the review base itself), completed with conclusion success on
every job (formatting, calculus, check, interpreter, smt, tooling). Its job logs, fetched with
`gh api .../actions/jobs/<id>/logs`, show "Successfully ran targets typecheck, lint, test, test-browser" for
`calculus`, `check` and `interpreter` in both replay passes, with `check`'s `src/loops.test.ts (50 tests)`,
`calculus`'s `residue.test.ts (3 tests)` and `simplify.test.ts (25 tests)`, and `interpreter`'s
`strategies.test.ts (10 tests)`, `failures.test.ts (24 tests)` and `constants.test.ts (15 tests)` passing in node and
chromium (measured). The fix tasks that changed T014's files and name its criteria: T044 and T045 (their `## Review
findings` and Logs) and T066, whose Log measures the defect gone at 7e02eeb and names the tests that pin the fix; T066
changed no product code (`git show --stat efce5cc` touches only its task file; 389202e touches only the Verify
ledger). Nothing was re-run locally: the CI run at the review base covers every test this review cites.

## T013 — Add the residue and the tagged simplifier to calculus: pass

- ✅ T013/AC1 — `packages/calculus/src/residue.test.ts:19`, `:25` and `:33` at 389202e: the residue is `true` for a
  step that keeps the invariant and for the invariant's conjuncts in another order, and is the guard alone for the
  step the invariant does not give; 3 tests passed in node and chromium in run 50605640997.
- ✅ T013/AC2 — `packages/calculus/src/simplify.test.ts:116` (`it.each(lawCases)`, one test per published law, tag
  `general`), `:129` (`publishes only the laws tested here, each tagged general`, so no untested law is published),
  and held-out E8 at `:170` (`returns an already simplified predicate unchanged`); 25 tests passed in node and
  chromium in run 50605640997.
- ✅ T013/AC3 — the describe `on a statement with two true guards` (`simplify.test.ts:184`) compares `evaluate` of the
  simplified `wp` and `wlp` for several postconditions, and `:217` keeps the wp of a disjunction true where neither
  disjunct's wp holds, so no law distributes over a disjunction or merges a guarded command; passed in run
  50605640997.

Warnings (non-blocking):
- none

Contract violations (blocking):
- none: no fix task of this cycle changed a T013 file; the landing's file scope was settled in cycle 1.

## T014 — Report loop obligations, refinement steps and logical constants from check: pass

- ✅ T014/AC1 — `packages/check/src/loops.test.ts` at 389202e: `:577` (the five loop obligations named), `:103`
  (off-by-one step refuted with the states before and after and the variant in each), held-out E9 at `:118` and
  `:129` (bound met at variant 0, refuted at variant -1 reporting that value), the partly refined program at `:744`
  and `:788` (and the refusal guard at `:758`), the increment and swap specified with `entry` at `:672` and `:695`,
  and held-out E21 at `:800` (the constant's value in the counterexample); 50 tests passed in node and chromium in run
  50605640997.
- ✅ T014/AC2 — `required test 6` (`:628`, `:636`), `required test 10` (`:81`, `:92`), `required test 11` (`:590`)
  and `required test 16` (`:646`) exist and passed in run 50605640997.
- ✅ T014/AC3 — `required test 11` (`:590`) expects the three non-variant loop obligations, with no variant
  obligation, under partial correctness; passed in run 50605640997.
- ✅ T014/IF1 — `check` still reads `obligations` and each obligation's `loop` index to find its repetition; T044,
  T045 and T066 changed only `run.ts`, `loops.ts` and `loops.test.ts` (their Logs and file lists) and no obligation or
  program shape.
- ✅ T014/IF2 — `run` (`packages/check/src/run.ts:11-61`) has a case for every statement kind (`skip`, `assertion`,
  `compose`, `alternative`, `repetition`, `local`, `assign`, `abort`, `specification`) and builds none; the forms are
  consumed as T010 sets them.
- ✅ T014/IF3 — the `check` API bullet, the cycle 1 failure, re-checked at the review base and now met. The
  assignment-only shortcut is gone: `run` returns every state a body can end in (`run.ts:11-61`), a nested loop
  follows every open guard (`repeated`, `run.ts:83` onward), and `failedStep` (`packages/check/src/loops.ts:47-70`)
  reports the first reached after-state whose variant is not lowered as `after`, `variantBefore`, `variantAfter`. The
  bodies the cycle 1 finding named are pinned with all three fields: a sequence of two assignments (`loops.test.ts:208`),
  an alternative (`:229`), a nested loop (`:321`), and a nested loop in both guard orders (`:391`, `:418`), so the
  report does not depend on guard order. The two shapes without `after` and `variantAfter` follow Lars's rulings,
  recorded in their home record at the review base, `.project/research/SYNTHESIS.md` `## Settled` (lines 55 to 66):
  a body that reaches no state (Lars, 2026-12-05: "1-2: OK"; abort `:474`, a nested loop returning to a visited state
  `:487`, a nested loop passing the step bound `:506`, an undefined guard `:530`, a specification statement `:188`),
  and a body whose reached states all lower the variant while a nested loop's invariant fails on entry (Lars,
  2026-12-05: "1: OK"; describe at `:550`). The ruling states that INTENT SC6 holds unchanged. The public type
  (`packages/check/src/results.ts:40-47`) keeps those fields optional to carry the ruled shapes. All passed in node and
  chromium in run 50605640997.

Warnings (non-blocking):
- Finding 13 of the first milestone review (the one-point rule in `packages/check/src/one-point.ts`) still bears on
  N2 through the solver route added in wave 6; T051 (pending) carries the fix. No criterion of this wave fails on it.
- A nested loop with more than 1000 distinct reachable states can leave out an end state queued but not yet visited
  when `stepBound` is reached (carried from the pre-rewrite cycle 3); no criterion or ruling asks for more than the
  bound gives.

Contract violations (blocking):
- none: T044, T045 and T066 changed only paths under `packages/check/src` and their own task files; T066 changed no
  product file.

## T015 — Run program values in the interpreter under seeded strategies: pass

- ✅ T015/AC1 — run 50605640997's `Check interpreter` job ran typecheck, lint, test and test-browser for project
  `interpreter` and succeeded; tag and dependency settled in cycle 1, and no fix task of this cycle touched
  `packages/interpreter`.
- ✅ T015/AC2 — `packages/interpreter/src/strategies.test.ts` (held-out E12 at `:60`, `gives the same run for the same
  seed`) and `constants.test.ts` (E22 at `:35` and `:55`, E23 at `:110`); 10 and 15 tests passed in node and chromium
  in run 50605640997.
- ✅ T015/AC3 — `packages/interpreter/src/failures.test.ts`, 24 tests passed in node and chromium in run 50605640997;
  the failure shapes were settled in cycle 1 and no fix task of this cycle changed the file.
- ✅ T015/IF1 — package layout settled in cycle 1; unchanged by any fix task of this cycle.
- ✅ T015/IF2 — the imports from `@nuenen/calculus` settled in cycle 1; unchanged by any fix task of this cycle.
- ✅ T015/IF3 — statement forms consumed as settled in cycle 1; unchanged by any fix task of this cycle.
- ✅ T015/IF4 — `RunReport` keeps `bounded: true` as a literal type (`packages/interpreter/src/index.ts:43`) and every
  report sets it (`:61`, `:89`, `:103`); the declared types settled in cycle 1. The exhaustive strategy now runs, as
  T017 (wave 6) adds it; the throw was the Approach's interim behaviour until T017.

Warnings (non-blocking):
- `maxSteps: NaN` removes the step bound while the report still reads `bounded: true`; T054 (pending) carries the fix.
  N4 does not fail on it.

Contract violations (blocking):
- none

## Intent coverage

### SC3 — `npm exec -- nx show project calculus` (and the same for `check`, `smt`, `interpreter`) lists `typecheck`, `lint`, `test` and `test-browser`, and lint refuses an import the dependency table forbids, shown once in a throwaway file.: pass
- ✅ This wave's share (T015/AC1): run 50605640997 ran the four targets for `interpreter`. `calculus` belongs to T002,
  `check` and the throwaway import to T007, `smt` to T009.

### SC5 — At the `@nuenen/calculus` builder API, a subrange narrowing yields its obligation, the residue of a candidate step is the part the invariant does not give, each published simplifier law carries its tag and has a test, and the evaluator gives a predicate's value in a state.: pass
- ✅ This wave's share (T013/AC1, T013/AC2): the residue tests and one tagged, tested law per published law;
  held-out E8 (`simplify.test.ts:170`) passed in node and chromium in run 50605640997. The narrowing and evaluator
  clauses and E7 belong to T008.

### SC6 — At the `@nuenen/check` API, the walking skeleton's single assignment comes back proved by rule with its premises, and tests show each of the seven results reachable, the five loop obligations named, a refuted variant step reported with both states and both variant values, a refuted bound reported with the value that went negative, a partly refined program checked against its specification statements, and `smt` not loaded for rule and domain proofs; a swap and an increment specified with `entry` come back proved, and a refuted obligation that names a logical constant reports a counterexample that includes the constant's value.: pass
- ✅ This wave's share (T014/AC1, T014/IF3): the five loop obligations named, the refuted variant step with both
  states and both variant values (`loops.test.ts:103`, and every reachable-state body shape at `:208` to `:445`), the
  refuted bound with `variant: -1n`, the partly refined program, the swap and the increment proved, and the constant
  in the counterexample; held-out E9 (`:118`, `:129`) and E21 (`:800`) passed in run 50605640997. The no-state shapes
  follow Lars's 2026-12-05 rulings, which state SC6 holds unchanged (`.project/research/SYNTHESIS.md` `## Settled`).
  The seven results and `smt` not loaded belong to T012 and T016, the walking skeleton to T007, E10 to T018.
- ✅ N2 (judgment): the fix tasks changed only the values attached to an already `refuted` result (`failedStep`,
  `run`); no path from a sampled or refused result to a proved one was added, and the one-point guard test
  (`loops.test.ts:758`, refused, never proved) passed in run 50605640997. Finding 13 stays with T051.

### SC7 — Required tests 1 to 12 and 16 exist at the `check` seam and pass.: pass
- ✅ This wave's share (T014/AC2): required tests 6, 10, 11 and 16 in `packages/check/src/loops.test.ts` passed in
  run 50605640997. Tests 1 to 5, 7 and 9 belong to T012, 8 and 12 to later tasks.

### SC8 — At the `@nuenen/interpreter` API, tests run a nondeterministic program under each strategy, the exhaustive mode reports a cycle, an abort and the longest path, and results read as bounded.: pass
- ✅ This wave's share (T015/AC2): the strategy tests and held-out E12, E22 and E23 passed in run 50605640997, and
  every report reads `bounded: true`. The exhaustive mode belongs to T017.

## Fixed since last cycle

- T014/IF3, the `check` API bullet — confirmed fixed at 389202e: every reachable-state body reports `after`,
  `variantBefore` and `variantAfter` (`loops.test.ts:208`, `:229`, `:321`, `:391`, `:418`, `:445`), passing in run
  50605640997. The cycle 1 warning that the no-state rulings had no home record is withdrawn: cycle 1 looked in
  `.project/SYNTHESIS.md`, but the rulings are recorded in `.project/research/SYNTHESIS.md` `## Settled`, lines 55 to
  66, at the review base.
- Regressions: none found; T013's and T015's evidence holds at the review base and their tests passed in run
  50605640997.

## Summary for orchestrator

- blocked findings: none
- repeat offenders: T014/IF3 failed in the pre-rewrite cycles and in cycle 1 at the original landings; it is met at
  the review base.
- warnings worth a human eye: Finding 13 (T051) and `maxSteps: NaN` (T054) stay with their pending fix tasks.
